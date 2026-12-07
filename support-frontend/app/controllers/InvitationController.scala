package controllers

import actions.AsyncAuthenticatedBuilder.OptionalAuthRequest
import actions.CustomActionBuilders
import com.gu.i18n.Currency.GBP
import com.gu.identity.model.User
import com.gu.monitoring.SafeLogging
import com.gu.support.workers.{DigitalPack, Monthly}
import config.Configuration.GuardianDomain
import org.joda.time.DateTime
import play.api.http.ContentTypes.JSON
import play.api.http.Status.{GONE, OK}
import play.api.libs.json.Json
import play.api.mvc._
import play.api.mvc.Security.AuthenticatedRequest
import services.MultipleAccountApiService

import scala.concurrent.{ExecutionContext, Future}
import scala.util.Try

object InvitationController extends Results {
  private val ExpiredBody = Json.obj("reason" -> "expired")
  private val AlreadyAcceptedBody = Json.obj("reason" -> "alreadyAccepted")

  // expiryDate from the multiple-account API is in epoch seconds
  def resultFromGetInvitation(status: Int, body: String, nowSeconds: Long = System.currentTimeMillis() / 1000): Result =
    if (status == GONE) {
      Status(GONE)(AlreadyAcceptedBody)
    } else if (status != OK) {
      Status(status)(body).as(JSON)
    } else {
      Try((Json.parse(body) \ "expiryDate").asOpt[Long]).toOption.flatten match {
        case Some(expiryDate) if expiryDate <= nowSeconds => Status(GONE)(ExpiredBody)
        case Some(_) => Ok(body).as(JSON)
        case None => InternalServerError("Invitation response missing expiryDate")
      }
    }

  /** Benefit cookies for a secondary user who has just accepted a Digital plus (digipack) invitation. Set on the accept
    * response so they are present before the multiple-account API finishes creating the subscription record. Currency
    * and billing period do not affect the cookies; DigitalPack selects the digipack set.
    */
  def resultFromAcceptInvitation(status: Int, body: String, domain: GuardianDomain, now: DateTime): Result = {
    val result = Status(status)(body)
    if (status >= 200 && status < 300) {
      val cookies = SubscriptionProductCookiesCreator(domain).createCookiesForProduct(DigitalPack(GBP, Monthly), now)
      result.withCookies(cookies: _*)
    } else result
  }
}

class InvitationController(
    components: ControllerComponents,
    actionRefiners: CustomActionBuilders,
    multipleAccountApiService: MultipleAccountApiService,
    guardianDomain: GuardianDomain,
)(implicit ec: ExecutionContext)
    extends AbstractController(components)
    with SafeLogging {

  import actionRefiners._

  type AuthenticatedUserRequest[A] = AuthenticatedRequest[A, User]

  private val RequireAuthenticatedUser = new ActionRefiner[OptionalAuthRequest, AuthenticatedUserRequest] {
    override protected def executionContext: ExecutionContext = ec

    override protected def refine[A](
        request: OptionalAuthRequest[A],
    ): Future[Either[Result, AuthenticatedUserRequest[A]]] =
      request.user match {
        case Some(user) => Future.successful(Right(new AuthenticatedRequest(user, request)))
        case None =>
          logger.warn("acceptInvitation called but user is not authenticated")
          Future.successful(Left(Unauthorized("User must be authenticated to access this endpoint")))
      }
  }

  /** Proxies the multiple-account API so that the x-api-key stays server side. The upstream status codes are meaningful
    * to the client (404 = unknown invitation code, 400 = invitation cancelled, 410 = already accepted). A 200 whose
    * expiryDate has passed is returned as 410 with reason "expired" so expiry is decided with server time. Upstream 410
    * is returned with reason "alreadyAccepted".
    */
  def getInvitation(invitationCode: String): Action[AnyContent] = NoCacheAction().async {
    multipleAccountApiService
      .getInvitation(invitationCode)
      .map(response => InvitationController.resultFromGetInvitation(response.status, response.body))
      .recover { case err =>
        logger.error(scrub"Failed to fetch invitation from the multiple-account API", err)
        InternalServerError
      }
  }

  /** Proxies accepting an invitation. Authenticates the signed-in user from Okta cookies and forwards their identity id
    * as x-identity-id plus Authorization bearer (API requires both). Upstream status codes are passed through. A
    * successful accept also sets digipack benefit cookies.
    */
  def acceptInvitation(invitationCode: String): Action[AnyContent] =
    (MaybeAuthenticatedActionOnFormSubmission andThen RequireAuthenticatedUser).async { implicit request =>
      request.cookies.get("GU_ACCESS_TOKEN") match {
        case Some(cookie) =>
          multipleAccountApiService
            .acceptInvitation(invitationCode, request.user.id, cookie.value)
            .map(response =>
              InvitationController.resultFromAcceptInvitation(
                response.status,
                response.body,
                guardianDomain,
                DateTime.now(),
              ),
            )
            .recover { case err =>
              logger.error(scrub"Failed to accept invitation via the multiple-account API", err)
              InternalServerError
            }
        case None =>
          logger.error(scrub"No GU_ACCESS_TOKEN cookie found when accepting invitation")
          Future.successful(Unauthorized("No access token found"))
      }
    }

  /** Proxies declining an invitation without requiring the invitee to be signed in. Looks up the invitation to obtain
    * the secondaryIdentityId, then deletes with that identity id so the upstream API records a secondary rejection.
    * CSRF is enforced; login is not. Upstream status codes are passed through.
    */
  def deleteInvitation(invitationCode: String): Action[AnyContent] =
    MaybeAuthenticatedActionOnFormSubmission.async { _ =>
      multipleAccountApiService
        .getInvitation(invitationCode)
        .flatMap { getResponse =>
          if (getResponse.status != 200) {
            Future.successful(Status(getResponse.status)(getResponse.body))
          } else {
            (Json.parse(getResponse.body) \ "secondaryIdentityId").asOpt[String] match {
              case Some(secondaryIdentityId) =>
                multipleAccountApiService
                  .deleteInvitation(invitationCode, secondaryIdentityId)
                  .map(response => Status(response.status)(response.body))
                  .recover { case err =>
                    logger.error(scrub"Failed to delete invitation via the multiple-account API", err)
                    InternalServerError
                  }
              case None =>
                logger.error(scrub"Invitation response missing secondaryIdentityId")
                Future.successful(InternalServerError("Invitation response missing secondaryIdentityId"))
            }
          }
        }
        .recover { case err =>
          logger.error(scrub"Failed to fetch invitation before delete from the multiple-account API", err)
          InternalServerError
        }
    }
}
