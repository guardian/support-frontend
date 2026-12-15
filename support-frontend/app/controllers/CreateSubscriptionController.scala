package controllers

import actions.AsyncAuthenticatedBuilder.OptionalAuthRequest
import actions.CustomActionBuilders
import admin.settings.{AllSettings, AllSettingsProvider, On, Switches}
import cats.data.EitherT
import cats.implicits._
import com.gu.i18n.Currency
import com.gu.monitoring.SafeLogging
import com.gu.support.catalog.{Collection, HomeDelivery, NationalDelivery, Sunday}
import com.gu.support.config.StripeConfigProvider
import com.gu.support.paperround.PaperRoundServiceProvider
import com.gu.support.workers.CheckoutFailureReasons.CheckoutFailureReason
import com.gu.support.workers._
import config.Configuration.GuardianDomain
import config.RecaptchaConfigProvider
import controllers.CreateSubscriptionController._
import io.circe.{Encoder, Json, JsonObject}
import io.circe.generic.semiauto._
import io.circe.syntax._
import lib.PlayImplicits._
import models.GeoData
import models.identity.responses.IdentityErrorResponse._
import org.apache.pekko.actor.{ActorSystem, Scheduler}
import org.joda.time.DateTime
import play.api.http.Writeable
import play.api.libs.circe.Circe
import play.api.mvc._
import services.AsyncAuthenticationService.IdentityIdAndEmail
import services.stepfunctions.{CreateSupportWorkersRequest, SupportWorkersClient}
import services.{
  IdentityService,
  RecaptchaResponse,
  RecaptchaService,
  StripeCheckoutSessionService,
  TestUserService,
  UserBenefitsApiServiceProvider,
  UserBenefitsResponse,
  UserDetails,
}
import utils.CheckoutValidationRules.{Invalid, Valid}
import utils.{CheckoutValidationRules, NormalisedTelephoneNumber, PaperValidation}
import utils.FastlyGEOIP._

import java.net.URLEncoder
import scala.concurrent.{ExecutionContext, Future}
import scala.util.chaining._

object CreateSubscriptionController {

  private sealed abstract class CreateSubscriptionError
  private case class ServerError(message: String) extends CreateSubscriptionError
  private case class RequestValidationError(message: String) extends CreateSubscriptionError

  // An allowlist rather than a denylist, so that any PII field added to the request in future is redacted by default
  private val fieldsSafeToLog = Set(
    "product",
    "productInformation",
    "firstDeliveryDate",
    "appliedPromotion",
    "csrUsername",
    "salesforceCaseId",
    "ophanIds",
    "referrerAcquisitionData",
    "supportAbTests",
    "similarProductsConsent",
    "email",
    "deliveryAddress",
    "telephoneNumber",
    "firstName",
    "lastName",
  )
  private val redacted = Json.fromString("[redacted]")

  def redactForLogging(body: CreateSupportWorkersRequest): Json =
    body
      .copy(debugInfo = None, cmpConsentSnapshot = None)
      .asJson
      .mapObject(_.toIterable.foldLeft(JsonObject.empty) {
        case (acc, ("paymentFields", paymentFields)) =>
          acc.add("paymentFields", paymentFields.mapObject(_.filterKeys(_ == "paymentType")))
        case (acc, ("billingAddress", address)) =>
          acc.add("billingAddress", address.mapObject(_.filterKeys(_ == "country")))
        case (acc, (key, value)) if fieldsSafeToLog.contains(key) || value.isNull =>
          acc.add(key, value)
        case (acc, (key, _)) =>
          acc.add(key, redacted)
      })

}

sealed trait CreateResponse
case class CreateSubscriptionResponse(
    status: Status,
    userType: String,
    trackingUri: String,
    failureReason: Option[CheckoutFailureReason] = None,
    transactionId: Option[String] = None,
) extends CreateResponse

case class CreateStripeCheckoutSessionResponse(
    url: String,
    id: String,
) extends CreateResponse

object CreateSubscriptionResponse {
  implicit val encoder: Encoder[CreateSubscriptionResponse] = deriveEncoder
}
object CreateStripeCheckoutSessionResponse {
  implicit val encoder: Encoder[CreateStripeCheckoutSessionResponse] = deriveEncoder
}

class CreateSubscriptionController(
    client: SupportWorkersClient,
    actionRefiners: CustomActionBuilders,
    identityService: IdentityService,
    recaptchaService: RecaptchaService,
    recaptchaConfigProvider: RecaptchaConfigProvider,
    settingsProvider: AllSettingsProvider,
    testUsers: TestUserService,
    components: ControllerComponents,
    guardianDomain: GuardianDomain,
    paperRoundServiceProvider: PaperRoundServiceProvider,
    userBenefitsApiServiceProvider: UserBenefitsApiServiceProvider,
    stripeCheckoutSessionService: StripeCheckoutSessionService,
    stripeConfigProvider: StripeConfigProvider,
)(implicit val ec: ExecutionContext, system: ActorSystem)
    extends AbstractController(components)
    with Circe
    with SafeLogging {

  import actionRefiners._

  // This is just for readability
  private type CreateRequest = OptionalAuthRequest[CreateSupportWorkersRequest]

  private val createRequestBodyParser: BodyParser[CreateSupportWorkersRequest] = {
    val maxCreateJsonLength: Long = 200 * 1024
    circe.json(maxCreateJsonLength).validate { json =>
      val decoderResult = json.as[CreateSupportWorkersRequest]
      decoderResult.leftMap(error => Results.BadRequest(error.show))
    }
  }

  def create: EssentialAction =
    LoggingAndAlarmOnFailure {
      MaybeAuthenticatedActionOnFormSubmission.async(createRequestBodyParser) { implicit request =>
        implicit val settings: AllSettings = settingsProvider.getAllSettings()

        logDetailedMessage("attempting to create")
        logDetailedMessage(redactForLogging(request.body).noSpaces)

        // Only Direct Debit requests include a recaptchaToken.
        // For Stripe payments, recaptcha validation is done earlier in the flow
        val recaptchaToken =
          request.body.paymentFields match {
            case dd: DirectDebitPaymentFields => Some(dd.recaptchaToken)
            case _ => None
          }

        val errorOrStatusResponse = for {
          _ <- recaptchaToken match {
            case Some(token) => validateRecaptcha(token, testUsers.isTestUser(request))
            case None => EitherT.rightT[Future, RequestValidationError](())
          }
          result <- createSubscription
        } yield result

        toHttpResponse(errorOrStatusResponse, request.body.productInformation, request.body.email)

      }
    }

  private def createFormFieldsHash(
      requestBody: CreateSupportWorkersRequest,
  ): String = {
    FormFieldsHash.create(
      email = requestBody.email,
      firstName = requestBody.firstName,
      lastName = requestBody.lastName,
      telephoneNumber = requestBody.telephoneNumber,
      billingAddress = requestBody.billingAddress,
      deliveryAddress = requestBody.deliveryAddress,
      deliveryInstructions = requestBody.deliveryInstructions,
    )
  }

  private def createCheckoutSession(
      stripePublicKey: StripePublicKey,
      email: String,
      currency: Currency,
      isTestUser: Boolean,
      referer: Option[String],
      requestBody: CreateSupportWorkersRequest,
  ): EitherT[Future, CreateSubscriptionError, CreateStripeCheckoutSessionResponse] = {
    logger.info(s"Attempting to create checkout session with referer: ${referer.getOrElse("none")}")

    val urls = for {
      referer <- referer
      successUrl <- StripeCheckoutSessionService.buildSuccessUrl(referer)
      cancelUrl <- StripeCheckoutSessionService.validateCancelUrl(referer)
    } yield (successUrl, cancelUrl)

    urls match {
      case Some((validSuccessUrl, validCancelUrl)) =>
        val fieldsHash = createFormFieldsHash(requestBody)
        stripeCheckoutSessionService
          .createCheckoutSession(
            stripePublicKey,
            email,
            currency,
            isTestUser,
            validSuccessUrl,
            validCancelUrl,
            fieldsHash,
          )
          .leftMap[CreateSubscriptionError](ServerError)
          .map[CreateStripeCheckoutSessionResponse] { response =>
            CreateStripeCheckoutSessionResponse(url = response.url, id = response.id)
          }
      case _ => EitherT.leftT[Future, CreateStripeCheckoutSessionResponse](ServerError("Invalid referer"))
    }
  }

  def createStripeCheckoutSession: EssentialAction =
    LoggingAndAlarmOnFailure {
      MaybeAuthenticatedActionOnFormSubmission.async(createRequestBodyParser) { implicit request =>
        implicit val settings: AllSettings = settingsProvider.getAllSettings()

        logDetailedMessage("attempting to initiate Stripe checkout session")
        logDetailedMessage(redactForLogging(request.body).noSpaces)
        val stripePublicKey = request.body.paymentFields match {
          case stripeHosted: StripeHostedPaymentFields => stripeHosted.stripePublicKey
          case _ =>
            throw new RuntimeException("Stripe checkout session can only be created with StripeHostedPaymentFields")
        }

        val errorOrStatusResponse = for {
          _ <- validate(request, settings.switches)
          _ <- validateStripeHostedCheckout(
            stripePublicKey,
            request.body.productInformation,
            testUsers.isTestUser(request),
          )
          result <- createCheckoutSession(
            stripePublicKey = stripePublicKey,
            email = request.body.email,
            currency = request.body.currency,
            isTestUser = testUsers.isTestUser(request),
            referer = request.headers.get("referer"),
            requestBody = request.body,
          )
        } yield result

        toHttpResponse(errorOrStatusResponse, request.body.productInformation, request.body.email)
      }
    }

  // Stripe hosted checkout is only supported for Sunday newspaper subscriptions paid via the Tortoise Media account
  private def validateStripeHostedCheckout(
      stripePublicKey: StripePublicKey,
      product: ProductInformation,
      isTestUser: Boolean,
  ): EitherT[Future, CreateSubscriptionError, Unit] = {
    val tortoiseMediaPublicKey = stripeConfigProvider.get(isTestUser).tortoiseMediaAccount.publicKey

    val isSundayNewspaperSub = product match {
      case ProductInformation("HomeDelivery" | "SubscriptionCard", "Sunday", _, _, _, _, _) => true
      case _ => false
    }

    if (stripePublicKey != tortoiseMediaPublicKey) {
      EitherT.leftT(
        RequestValidationError("Stripe hosted checkout is only supported with the Tortoise Media Stripe account"),
      )
    } else if (!isSundayNewspaperSub) {
      EitherT.leftT(
        RequestValidationError(
          "Stripe hosted checkout is only supported for Sunday HomeDelivery or SubscriptionCard subscriptions",
        ),
      )
    } else {
      EitherT.rightT(())
    }
  }

  // Returns a Right if validation succeeds
  private def validateRecaptcha(token: String, isTestUser: Boolean)(implicit
      settings: AllSettings,
      request: CreateRequest,
  ): EitherT[Future, RequestValidationError, Unit] = {
    val recaptchaBackendEnabled =
      settings.switches.recaptchaSwitches.enableRecaptchaBackend.contains(On)
    val recaptchaFrontendEnabled =
      settings.switches.recaptchaSwitches.enableRecaptchaFrontend.contains(On)
    // We never validate on backend unless frontend validation is Enabled
    val recaptchaEnabled = recaptchaFrontendEnabled && recaptchaBackendEnabled

    val v2RecaptchaSecretKey = recaptchaConfigProvider.get(isTestUser).v2SecretKey

    if (recaptchaEnabled) {
      logDetailedMessage("validating recaptcha")
      recaptchaService
        .verify(token, v2RecaptchaSecretKey)
        .leftMap(err => RequestValidationError(err))
        .subflatMap {
          case RecaptchaResponse(true, _) => Right(())

          case RecaptchaResponse(false, errorCodes) =>
            logErrorDetailedMessage(s"recaptcha failed with error codes: ${errorCodes.getOrElse(Nil).mkString(", ")}")
            Left(RequestValidationError(RecaptchaResponse.recaptchaFailedCode))
        }
    } else {
      EitherT.rightT(())
    }
  }

  private def validateBenefitsForAdLitePurchase(
      response: UserBenefitsResponse,
      userSignedIn: Boolean,
  ): EitherT[Future, CreateSubscriptionError, Unit] = {
    if (response.benefits.contains("adFree") || response.benefits.contains("allowRejectAll")) {
      val errorCode =
        if (userSignedIn) "guardian_ad_lite_purchase_not_allowed_signed_in" else "guardian_ad_lite_purchase_not_allowed"
      EitherT.leftT(RequestValidationError(errorCode))
    } else {
      // Eligible
      EitherT.rightT(())
    }
  }

  private def validateUserIsEligibleForPurchase(
      request: Request[CreateSupportWorkersRequest],
      userDetails: UserDetailsWithSignedInStatus,
  ): EitherT[Future, CreateSubscriptionError, Unit] = {
    request.body.productInformation.productKey match {
      case Some(ProductKey.GuardianAdLite) => {
        for {
          benefits <- userBenefitsApiServiceProvider
            .forUser(testUsers.isTestUser(request))
            .getUserBenefits(userDetails.userDetails.identityId)
            .leftMap(_ => ServerError("Something went wrong calling the user benefits API"))
          _ <- validateBenefitsForAdLitePurchase(benefits, userDetails.isSignedIn)
        } yield ()
      }
      case _ => EitherT.rightT(())
    }
  }

  case class UserDetailsWithSignedInStatus(
      userDetails: UserDetails,
      isSignedIn: Boolean,
  )

  private def createSubscription(implicit
      settings: AllSettings,
      request: CreateRequest,
  ): EitherT[Future, CreateSubscriptionError, CreateSubscriptionResponse] = {

    val maybeLoggedInUserDetails =
      request.user.map(authIdUser =>
        UserDetailsWithSignedInStatus(
          UserDetails(authIdUser.id, authIdUser.primaryEmailAddress, "current"),
          isSignedIn = true,
        ),
      )

    logDetailedMessage("createSubscription")

    val inOnboardingExperiment =
      settings.switches.featureSwitches.enableThankYouOnboarding.exists(_.isOn) &&
        request.body.productInformation.productKey.exists(AllSettings.thankYouOnboardingProducts.contains)

    for {
      _ <- validate(request, settings.switches)
      userDetails <- maybeLoggedInUserDetails match {
        case Some(userDetails) => EitherT.pure[Future, CreateSubscriptionError](userDetails)
        case None =>
          getOrCreateIdentityUser(
            request.body,
            request.headers.get("Referer"),
            !inOnboardingExperiment,
            request.geoData,
          )
            .map(userDetails => UserDetailsWithSignedInStatus(userDetails, isSignedIn = false))
            .leftMap(mapIdentityErrorToCreateSubscriptionError)
      }

      _ <- validateUserIsEligibleForPurchase(request, userDetails)

      supportWorkersUser = buildSupportWorkersUser(userDetails.userDetails, request.body, testUsers.isTestUser(request))

      statusResponse <- client
        .createSubscription(request, supportWorkersUser, request.uuid)
        .leftMap[CreateSubscriptionError](ServerError)

    } yield CreateSubscriptionResponse(
      statusResponse.status,
      userDetails.userDetails.userType,
      statusResponse.trackingUri,
      statusResponse.failureReason,
      statusResponse.transactionId,
    )
  }

  private def mapIdentityErrorToCreateSubscriptionError(identityError: IdentityError): CreateSubscriptionError =
    identityError match {
      case EmailProviderRejected(_) => RequestValidationError(emailProviderRejectedCode)
      case InvalidEmailAddress(_) => RequestValidationError(invalidEmailAddressCode)
      // We're mapping this to a ServerError because it shouldn't ever happen, but sometimes does. Even though we
      // asked identity (in getOrCreateIdentityUser) whether the user exists first, sometimes we get an answer of no
      // back but then attempting to create returns this error.
      case EmailAddressAlreadyTaken(_) => ServerError(emailAddressAlreadyTakenCode)
      case OtherIdentityError(message, description, endpoint) =>
        endpoint match {
          case Some(GuestEndpoint) => ServerError(s"Identity error calling /guest: $message; $description")
          case Some(UserEndpoint) => ServerError(s"Identity error calling /user: $message; $description")
          case None => ServerError(s"Error calling Identity: $message: $description")
        }
    }

  private def logErrorDetailedMessage(message: String)(implicit request: CreateRequest): Unit = {
    val maybeLoggedInIdentityIdAndEmail =
      request.user.map(authIdUser => IdentityIdAndEmail(authIdUser.id, authIdUser.primaryEmailAddress))

    val userDesc = maybeLoggedInIdentityIdAndEmail match {
      case None => (request.body.email, "guest")
      case Some(idAndEmail) => (idAndEmail.primaryEmailAddress, "logged-in")
    }
    logger.error(
      scrub"[CreateSubscriptionController] [${request.uuid}] [${userDesc._1}] [${userDesc._2}] [${request.body.productInformation.describe}] $message",
    )
  }

  private def logDetailedMessage(message: String)(implicit request: CreateRequest): Unit = {
    val maybeLoggedInIdentityIdAndEmail =
      request.user.map(authIdUser => IdentityIdAndEmail(authIdUser.id, authIdUser.primaryEmailAddress))

    val (user, desc) = maybeLoggedInIdentityIdAndEmail match {
      case None => (request.body.email, "guest")
      case Some(idAndEmail) => (idAndEmail.primaryEmailAddress, "logged-in")
    }
    logger.info(
      s"[CreateSubscriptionController] [${request.uuid}] [$user] [$desc] [${request.body.productInformation.describe}] $message",
    )
  }

  private def getOrCreateIdentityUser(
      body: CreateSupportWorkersRequest,
      referer: Option[String],
      sendIdentityVerificationEmail: Boolean,
      geoData: GeoData,
  ): EitherT[Future, IdentityError, UserDetails] = {
    implicit val scheduler: Scheduler = system.scheduler
    identityService.getOrCreateUserFromEmail(
      body.email,
      body.firstName,
      body.lastName,
      body.ophanIds.pageviewId,
      referer,
      sendIdentityVerificationEmail,
      geoData,
    )
  }

  private def validate(
      request: Request[CreateSupportWorkersRequest],
      switches: Switches,
  ): EitherT[Future, CreateSubscriptionError, Unit] = {
    val validationResult = request.body.productInformation.productKey match {
      case Some(ProductKey.NationalDeliveryNewspaper) =>
        request.body.deliveryAddress match {
          case Some(Address(_, _, _, _, Some(postcode), _)) =>
            PaperValidation.deliveryAgentChosenWhichCoversPostcode(
              paperRoundServiceProvider.forUser(false),
              request.body.productInformation.deliveryAgentId,
              postcode,
            )
          case Some(Address(_, _, _, _, None, _)) => Future.successful(Invalid("No delivery postcode"))
          case None => Future.successful(Invalid("No delivery address"))
        }
      case _ => Future.successful(Valid)
    }
    EitherT(
      validationResult.map(deliveryAgentValid => {
        val paymentMethodEnabledValidation = CheckoutValidationRules
          .checkRecurringPaymentMethodEnabled(
            request.body.currency,
            request.body.paymentFields,
            switches,
          )
        val validationRulesResult = CheckoutValidationRules.validate(request.body)

        paymentMethodEnabledValidation and validationRulesResult and deliveryAgentValid match {
          case Valid => Right(())
          case Invalid(message) => Left(RequestValidationError(message))
        }
      }),
    )
  }

  // When the user completes the checkout, remove the incomplete checkout cookie
  private val discardIncompleteCheckoutCookie =
    DiscardingCookie(name = "GU_CO_INCOMPLETE", domain = Some(guardianDomain.value))

  private def toHttpResponse[A <: CreateResponse](
      result: EitherT[Future, CreateSubscriptionError, A],
      product: ProductInformation,
      userEmail: String,
  )(implicit request: CreateRequest, writeable: Writeable[String], encoder: Encoder[A]): Future[Result] = {
    result.value.flatMap {
      case Left(error) =>
        logErrorDetailedMessage(s"create failed due to $error")
        val errResult = error match {
          case err: RequestValidationError =>
            // Store the error message in the result.header.reasonPhrase this will allow us to
            // avoid alerting for disallowed email addresses in LoggingAndAlarmOnFailure
            Result(
              header = new ResponseHeader(
                status = BAD_REQUEST,
                reasonPhrase = Some(err.message),
              ),
              body = writeable.toEntity(err.message),
            )
          case ServerError(code) if code == emailAddressAlreadyTakenCode =>
            Result(
              header = new ResponseHeader(
                status = INTERNAL_SERVER_ERROR,
                reasonPhrase = Some(emailAddressAlreadyTakenCode),
              ),
              body = writeable.toEntity(""),
            )
          case _: ServerError =>
            InternalServerError
        }
        Future.successful(errResult)
      case Right(createSubscriptionResponse) =>
        logDetailedMessage("create succeeded")
        cookies(product, userEmail).map { cookies =>
          val response = Accepted(createSubscriptionResponse.asJson)
            .withCookies(cookies: _*)
            .discardingCookies(discardIncompleteCheckoutCookie)
          createSubscriptionResponse match {
            case subscription: CreateSubscriptionResponse =>
              SupportWorkersStatus.rememberJob(response, subscription.trackingUri)
            case _ => response
          }
        }
    }
  }

  case class CheckoutCompleteCookieBody(
      userType: String,
      product: String,
  )
  private object CheckoutCompleteCookieBody {
    implicit val encoder: Encoder[CheckoutCompleteCookieBody] =
      deriveEncoder[CheckoutCompleteCookieBody]
  }
  private def checkoutCompleteCookies(productKey: ProductKey, userEmail: String): Future[List[Cookie]] = {
    identityService
      .getUserType(userEmail)
      .fold(
        err => {
          logger.error(scrub"Failed to retrieve user type for $userEmail: $err")
          logger.error(scrub"Failed to create GU_CO_COMPLETE cookie")
          List.empty
        },
        response => {
          logger.info(s"Successfully retrieved user type for $userEmail")
          logger.info(s"USERTYPE: ${response.userType}")
          val cookieValue: String = CheckoutCompleteCookieBody(
            userType = response.userType,
            product = productKey.checkoutCompleteCookieValue,
          ).asJson.noSpaces

          List(
            Cookie(
              name = "GU_CO_COMPLETE",
              value = URLEncoder.encode(cookieValue, "UTF-8"),
              maxAge = Some(1209600), // fourteen days
              secure = true,
              httpOnly = false,
              domain = Some(guardianDomain.value),
            ),
          )
        },
      )
  }

  // Request validation rejects unknown products, so there is always a product key by the time we get here
  private def cookies(product: ProductInformation, userEmail: String): Future[List[Cookie]] =
    product.productKey match {
      case Some(productKey) =>
        val productCookies =
          SubscriptionProductCookiesCreator(guardianDomain).createCookiesForProduct(productKey, DateTime.now())
        checkoutCompleteCookies(productKey, userEmail).map(_ ++ productCookies)
      case None => Future.successful(List.empty)
    }

  private def buildSupportWorkersUser(
      userDetails: UserDetails,
      request: CreateSupportWorkersRequest,
      isTestUser: Boolean,
  ) = {
    User(
      id = userDetails.identityId,
      primaryEmailAddress = userDetails.email,
      title = request.title,
      firstName = request.firstName,
      lastName = request.lastName,
      billingAddress = request.billingAddress,
      deliveryAddress = request.deliveryAddress,
      telephoneNumber = for {
        phoneNo <- request.telephoneNumber
        updatedNo <- NormalisedTelephoneNumber
          .formatFromStringAndCountry(phoneNo, request.billingAddress.country)
          .tap(_.left.foreach(logger.warn))
          .toOption
      } yield updatedNo,
      isTestUser = isTestUser,
      deliveryInstructions = request.deliveryInstructions,
    )
  }
}
