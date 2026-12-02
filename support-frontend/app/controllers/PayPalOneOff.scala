package controllers

import actions.CustomActionBuilders
import admin.settings.{AllSettings, AllSettingsProvider, SettingsSurrogateKeySyntax}
import assets.{AssetsResolver, RefPath}
import cats.implicits._
import com.gu.monitoring.{SafeLogger, SafeLogging}
import play.api.libs.circe.Circe
import play.api.libs.json.{JsObject, JsString, JsValue, Json}
import play.api.mvc._
import services._
import views.EmptyDiv

import scala.concurrent.ExecutionContext
import scala.util.Try
import scala.concurrent.Future

object PayPalOneOff {
  private val PaymentReference = "confirmedPayPalReference"
  private val TransactionId = "confirmedPayPalTransactionId"

  def confirmation(request: RequestHeader): Option[Map[String, String]] =
    for {
      reference <- request.getQueryString("paymentReference")
      if request.session.get(PaymentReference).contains(reference)
    } yield Map("paymentReference" -> reference) ++ request.session
      .get(TransactionId)
      .filter(_.nonEmpty)
      .map("transactionId" -> _)
}

class PayPalOneOff(
    actionBuilders: CustomActionBuilders,
    assets: AssetsResolver,
    testUsers: TestUserService,
    components: ControllerComponents,
    paymentAPIService: PaymentAPIService,
    settingsProvider: AllSettingsProvider,
)(implicit val ec: ExecutionContext)
    extends AbstractController(components)
    with Circe
    with SettingsSurrogateKeySyntax
    with SafeLogging {

  import actionBuilders._
  import PayPalOneOff._

  implicit val a: AssetsResolver = assets

  private val fallbackAcquisitionData: JsValue = JsObject(Seq("platform" -> JsString("SUPPORT")))

  def paypalError: Action[AnyContent] = PrivateAction { implicit request =>
    implicit val settings: AllSettings = settingsProvider.getAllSettings()
    Ok(
      views.html.main(
        "Support the Guardian | PayPal Error",
        EmptyDiv("paypal-error-page"),
        RefPath("payPalErrorPage.js"),
        None,
      )(),
    ).withSettingsSurrogateKey
  }

  def resultFromPaymentAPIError(
      error: PaymentAPIResponseError[PayPalError],
  )(implicit request: RequestHeader): Result = {
    error match {
      case PaymentAPIResponseError.APIError(err: PayPalError) =>
        paymentAPIService.logErrorResponse(err)
        Redirect(routes.PayPalOneOff.paypalError())
      case _ => Redirect(routes.PayPalOneOff.paypalError())
    }
  }

  def resultFromPaypalSuccess(success: PayPalSuccess, country: String, thankyou: String, paymentReference: String)(
      implicit request: RequestHeader,
  ): Result = {
    logger.info(s"One-off contribution for Paypal payment is successful")
    val redirect = Redirect(s"/$country/$thankyou", Map("paymentReference" -> Seq(paymentReference)))
      .addingToSession(
        PaymentReference -> paymentReference,
        TransactionId -> success.transactionId.getOrElse(""),
      )
      .withHeaders(CACHE_CONTROL -> "private, no-store")
    success.guestAccountCreationToken.fold {
      logger.info("Redirecting to thank you page without guestAccountCreationToken")
      redirect
    } { guestAccountCreationToken =>
      logger.info("Redirecting to thank you page with guestAccountCreationToken in flash session")
      redirect.flashing("guestAccountCreationToken" -> guestAccountCreationToken)
    }
  }

  def getAquisitionData(cookies: Cookies): JsValue = {
    (for {
      cookie <- cookies.get("acquisition_data")
      cookieAcquisitionData <- Try {
        val parsed = Json.parse(java.net.URLDecoder.decode(cookie.value, "UTF-8"))

        cookies.get("_ga") match {
          case Some(gaId) => parsed.as[JsObject] + ("gaId" -> Json.toJson(gaId.value))
          case None => parsed
        }
      }.toOption
    } yield cookieAcquisitionData).getOrElse(fallbackAcquisitionData)
  }

  def returnURL(
      paymentId: String,
      PayerID: String,
      email: String,
      country: String,
      thankyou: String,
  ): Action[AnyContent] =
    MaybeAuthenticatedActionOnFormSubmission.async { implicit request =>
      val acquisitionData = getAquisitionData(request.cookies)

      val paymentJSON = Json.obj(
        "paymentId" -> paymentId,
        "payerId" -> PayerID,
      )

      val similarProductsConsentCookie = request.cookies.get("gu_similar_products_consent")

      val similarProductsConsent = similarProductsConsentCookie.flatMap(_.value.toBooleanOption)

      val isTestUser = testUsers.isTestUser(request)
      val userAgent = request.headers.get("user-agent")

      paymentAPIService
        .executePaypalPayment(paymentJSON, acquisitionData, email, isTestUser, userAgent, similarProductsConsent)
        .fold(resultFromPaymentAPIError, success => resultFromPaypalSuccess(success, country, thankyou, paymentId))
    }

  def stripeReturnURL(
      country: String,
      email: String,
      payment_intent: String,
      redirect_status: String,
      stripePublicKey: String,
      currency: String,
      amount: Double,
  ): Action[AnyContent] =
    MaybeAuthenticatedActionOnFormSubmission.async { implicit request =>
      if (redirect_status != "succeeded") {
        logger.info(s"Stripe paypal payment redirect status=$redirect_status")
        Future.successful(Redirect(routes.PayPalOneOff.paypalError()))
      } else {
        val acquisitionData = getAquisitionData(request.cookies)

        val paymentDataJSON = Json.obj(
          "email" -> email,
          "currency" -> currency,
          "amount" -> amount,
          "stripePaymentMethod" -> "StripePaypal",
        )

        val similarProductsConsentCookie = request.cookies.get("gu_similar_products_consent")

        val similarProductsConsent = similarProductsConsentCookie.flatMap(_.value.toBooleanOption)

        val isTestUser = testUsers.isTestUser(request)

        val userAgent = request.headers.get("user-agent")

        paymentAPIService
          .completeStripePaypalPayment(
            payment_intent,
            paymentDataJSON,
            acquisitionData,
            stripePublicKey,
            isTestUser,
            userAgent,
            similarProductsConsent,
          )
          .fold(
            resultFromPaymentAPIError,
            success => resultFromPaypalSuccess(success, country, "thank-you", payment_intent),
          )
      }
    }
}
