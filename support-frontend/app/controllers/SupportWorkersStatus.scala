package controllers

import actions.{CacheControl, CustomActionBuilders}
import cats.instances.future._
import com.gu.monitoring.SafeLogging
import io.circe.syntax._
import lib.PlayImplicits._
import play.api.libs.circe.Circe
import play.api.mvc._
import services.stepfunctions.StatusResponse
import services.stepfunctions.SupportWorkersClient

import scala.concurrent.ExecutionContext

object SupportWorkersStatus {
  private val CheckoutJobs = "checkoutStatusUris"

  private def ownedJobs(request: RequestHeader): List[String] =
    request.session.get(CheckoutJobs).toList.flatMap(_.split("\n"))

  def rememberJob(result: Result, trackingUri: String)(implicit request: RequestHeader): Result =
    if (trackingUri.isEmpty) result
    else result.addingToSession(CheckoutJobs -> (trackingUri :: ownedJobs(request)).distinct.take(4).mkString("\n"))

  def visibleStatus(response: StatusResponse, request: RequestHeader): StatusResponse =
    if (ownedJobs(request).contains(response.trackingUri)) response
    else response.copy(transactionId = None)
}

class SupportWorkersStatus(
    client: SupportWorkersClient,
    components: ControllerComponents,
    actionRefiners: CustomActionBuilders,
)(implicit val exec: ExecutionContext)
    extends AbstractController(components)
    with Circe
    with SafeLogging {
  import actionRefiners._
  def status(jobId: String): Action[AnyContent] = MaybeAuthenticatedActionOnFormSubmission.async { implicit request =>
    client
      .status(jobId, request.uuid)
      .fold(
        { error =>
          logger.error(scrub"Failed to get status of step function execution for job ${jobId} due to $error")
          InternalServerError
        },
        response =>
          Ok(SupportWorkersStatus.visibleStatus(response, request).asJson)
            .withHeaders(CacheControl.noStore),
      )
  }
}
