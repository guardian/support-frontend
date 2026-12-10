package services.stepfunctions

import cats.data.EitherT
import cats.implicits._
import com.gu.i18n.{CountryGroup, Currency, Title}
import com.gu.monitoring.SafeLogging
import com.gu.support.acquisitions.{AbTest, AcquisitionData, CmpConsentSnapshot, OphanIds, ReferrerAcquisitionData}
import com.gu.support.encoding.Codec
import com.gu.support.encoding.Codec._
import com.gu.support.workers.CheckoutFailureReasons.CheckoutFailureReason
import com.gu.support.workers._
import com.gu.support.workers.states.{AnalyticsInfo, CheckoutFailureState, CreatePaymentMethodState}
import org.apache.pekko.actor.ActorSystem
import io.circe.{Decoder, Encoder, Json}
import org.joda.time.LocalDate
import play.api.mvc.{Call, Request}
import services.stepfunctions.CreateSupportWorkersRequest.GiftRecipientRequest
import services.stepfunctions.SupportWorkersClient._
import software.amazon.awssdk.services.sfn.model.{HistoryEventType, StateExitedEventDetails, StateMachineStatus}
import utils.SupportWorkersUtils

import java.util.UUID
import scala.concurrent.{ExecutionContextExecutor, Future}
import scala.util.{Failure, Success, Try}

object CreateSupportWorkersRequest {

  import com.gu.support.encoding.CustomCodecs._

  implicit val giftRecipientCodec: Codec[GiftRecipientRequest] = deriveCodec
  implicit val createSupportWorkersRequestCodec: Codec[CreateSupportWorkersRequest] = deriveCodec
  case class GiftRecipientRequest(
      title: Option[Title],
      firstName: String,
      lastName: String,
      email: Option[String],
      message: Option[String],
      deliveryDate: Option[LocalDate],
  )
}

case class CreateSupportWorkersRequest(
    title: Option[Title],
    firstName: String,
    lastName: String,
    billingAddress: Address,
    deliveryAddress: Option[Address],
    giftRecipient: Option[GiftRecipientRequest],
    product: ProductType,
    productInformation: Option[ProductInformation],
    firstDeliveryDate: Option[LocalDate],
    paymentFields: PaymentFields,
    appliedPromotion: Option[AppliedPromotion],
    csrUsername: Option[String],
    salesforceCaseId: Option[String],
    ophanIds: OphanIds,
    referrerAcquisitionData: ReferrerAcquisitionData,
    supportAbTests: Set[AbTest],
    email: String,
    telephoneNumber: Option[String],
    deliveryInstructions: Option[String],
    debugInfo: Option[String],
    similarProductsConsent: Option[Boolean],
    cmpConsentSnapshot: Option[CmpConsentSnapshot] = None,
    currency: Option[Currency] = None,
)

object SupportWorkersClient {

  sealed trait SupportWorkersError

  case object StateMachineFailure extends SupportWorkersError

  def apply(
      arn: StateMachineArn,
      stateWrapper: StateWrapper,
      supportUrl: String,
      call: String => Call,
  )(implicit system: ActorSystem): SupportWorkersClient =
    new SupportWorkersClient(arn, stateWrapper, supportUrl, call)
}

case class StatusResponse(
    status: Status,
    trackingUri: String,
    failureReason: Option[CheckoutFailureReason] = None,
    transactionId: Option[String] = None,
)

object StatusResponse {
  implicit val codec: Codec[StatusResponse] = deriveCodec
}

class SupportWorkersClient(
    arn: StateMachineArn,
    stateWrapper: StateWrapper,
    supportUrl: String,
    statusCall: String => Call,
)(implicit system: ActorSystem)
    extends SafeLogging {
  private implicit val sw: StateWrapper = stateWrapper
  private implicit val ec: ExecutionContextExecutor = system.dispatcher
  private val underlying = Client(arn)

  private def referrerAcquisitionDataWithGAFields(
      request: Request[CreateSupportWorkersRequest],
  ): ReferrerAcquisitionData = {
    val hostname = request.host
    val gaClientId = request.cookies.get("_ga").map(_.value)
    val userAgent = request.headers.get("user-agent")
    val ipAddress = request.remoteAddress
    request.body.referrerAcquisitionData.copy(
      hostname = Some(hostname),
      gaClientId = gaClientId,
      userAgent = userAgent,
      ipAddress = Some(ipAddress),
    )
  }

  private def getGiftRecipient(giftRecipient: GiftRecipientRequest, product: ProductType) =
    product match {
      case _: GuardianWeekly =>
        Right(
          GiftRecipient(
            giftRecipient.title,
            giftRecipient.firstName,
            giftRecipient.lastName,
            giftRecipient.email,
          ),
        )
      case _ =>
        Left(s"gifting is not supported for $product")
    }

  def createSubscription(
      request: Request[CreateSupportWorkersRequest],
      user: User,
      requestId: UUID,
  ): EitherT[Future, String, StatusResponse] = {
    for {
      giftRecipient <- EitherT.fromEither[Future](
        request.body.giftRecipient.map(getGiftRecipient(_, request.body.product)).sequence,
      )
      productInformation <- EitherT.fromOption[Future](
        request.body.productInformation,
        "productInformation is required",
      )
      createPaymentMethodState = CreatePaymentMethodState(
        requestId = requestId,
        user = user,
        giftRecipient = giftRecipient,
        // Fall back to the legacy product's currency for clients that don't send it yet
        currency = request.body.currency.getOrElse(request.body.product.currency),
        productInformation = productInformation,
        analyticsInfo = AnalyticsInfo(
          giftRecipient.isDefined,
          PaymentProvider.fromPaymentFields(request.body.paymentFields),
        ),
        paymentFields = request.body.paymentFields,
        acquisitionData = Some(
          AcquisitionData(
            ophanIds = request.body.ophanIds,
            referrerAcquisitionData = referrerAcquisitionDataWithGAFields(request),
            supportAbTests = request.body.supportAbTests,
          ),
        ),
        appliedPromotion = request.body.appliedPromotion,
        csrUsername = request.body.csrUsername,
        salesforceCaseId = request.body.salesforceCaseId,
        firstDeliveryDate = request.body.firstDeliveryDate,
        userAgent = request.headers.get("user-agent").getOrElse("Unknown"),
        ipAddress =
          request.headers.get("X-Forwarded-For").flatMap(_.split(',').headOption).getOrElse(request.remoteAddress),
        similarProductsConsent = request.body.similarProductsConsent,
        cmpConsentSnapshot = request.body.cmpConsentSnapshot,
      )
      name = SupportWorkersUtils.buildExecutionName(createPaymentMethodState)
      executionResult <- underlying
        .triggerExecution(createPaymentMethodState, user.isTestUser, name)
        .bimap(
          { error =>
            logger.error(scrub"[$requestId] Failed to trigger Step Function execution for ${user.id} - $error")
            StateMachineFailure.toString
          },
          { success =>
            logger.info(s"[$requestId] Successfully triggered Step Function execution for ${user.id} ($success)")
            underlying.jobIdFromArn(success.arn).map { jobId =>
              StatusResponse(
                status = Status.Pending,
                trackingUri = trackingUri(jobId),
              )
            } getOrElse {
              logger.error(
                scrub"[$requestId] Failed to parse ${success.arn} to a jobId after triggering Step Function execution for ${user.id}",
              )
              StatusResponse(
                status = Status.Failure,
                trackingUri = "",
                failureReason = Some(CheckoutFailureReasons.Unknown),
              )
            }

          },
        )
    } yield executionResult

  }

  def trackingUri(jobId: String): String = supportUrl + statusCall(jobId).url

  def status(jobId: String, requestId: UUID): EitherT[Future, SupportWorkersError, StatusResponse] = {

    def respondToClient(statusResponse: StatusResponse): StatusResponse = {
      logger.info(
        s"[$requestId] Client is polling for status - the current status for execution $jobId is: ${statusResponse.status}",
      )
      statusResponse
    }

    underlying
      .history(jobId)
      .bimap(
        { error =>
          logger.error(scrub"[$requestId] failed to get status of step function execution $jobId: $error")
          StateMachineFailure: SupportWorkersError
        },
        { events =>
          val detailedHistory = events.map(event => Try(event.stateExitedEventDetails()))
          val executionFailed = events.exists(event => StepFunctionExecutionStatus.isExecutionFailure(event.`type`()))
          respondToClient(
            StepFunctionExecutionStatus
              .checkoutStatus(detailedHistory, stateWrapper, trackingUri(jobId), executionFailed),
          )
        },
      )

  }

  def healthy(): Future[Boolean] =
    underlying.status().map(_.status() == StateMachineStatus.ACTIVE).getOrElse(false)

}

object StepFunctionExecutionStatus extends SafeLogging {

  def isExecutionFailure(eventType: HistoryEventType): Boolean =
    eventType == HistoryEventType.EXECUTION_FAILED ||
      eventType == HistoryEventType.EXECUTION_ABORTED ||
      eventType == HistoryEventType.EXECUTION_TIMED_OUT

  def checkoutStatus(
      detailedHistory: List[Try[StateExitedEventDetails]],
      stateWrapper: StateWrapper,
      trackingUri: String,
      executionFailed: Boolean = false,
  ): StatusResponse = {

    val searchForFinishedCheckout: Option[StatusResponse] = detailedHistory.collectFirst {
      case detailsAttempt if detailsAttempt.map(_.name()) == Success("CheckoutSuccess") =>
        val transactionId = detailsAttempt.toOption.flatMap { details =>
          stateWrapper
            .unWrap[Json](details.output())
            .toOption
            .flatMap(
              _.hcursor
                .downField("sendThankYouEmailState")
                .get[String]("subscriptionNumber")
                .toOption,
            )
        }
        StatusResponse(Status.Success, trackingUri, None, transactionId)
      case detailsAttempt if detailsAttempt.map(_.name()) == Success("SucceedOrFailChoice") =>
        StatusResponse(Status.Failure, trackingUri, getFailureDetails(stateWrapper, detailsAttempt.get))
    }

    searchForFinishedCheckout.getOrElse(
      StatusResponse(if (executionFailed) Status.Failure else Status.Pending, trackingUri),
    )

  }

  def getFailureDetails(
      stateWrapper: StateWrapper,
      eventDetails: StateExitedEventDetails,
  ): Option[CheckoutFailureReason] = {
    logger.info(s"Received ${eventDetails.name()} event details for checkout failure")
    stateWrapper.unWrap[CheckoutFailureState](eventDetails.output()) match {
      case Success(checkoutFailureState) =>
        Some(checkoutFailureState.checkoutFailureReason)
      case Failure(error) =>
        logger.error(scrub"Failed to determine checkout failure reason due to $error")
        None
    }

  }

}
