package services

import cats.data.EitherT
import cats.implicits._
import com.stripe.model.{Charge, Event, PaymentIntent}
import com.stripe.net.RequestOptions
import com.stripe.param.PaymentIntentCreateParams
import com.stripe.param.PaymentIntentCreateParams.ConfirmationMethod
import com.typesafe.scalalogging.StrictLogging

import scala.concurrent.Future
import scala.util.Try
import conf.{StripeAccountConfig, StripeConfig}
import model._
import model.stripe._

object StripeRefundValidation {
  val RefundEventType = "charge.refunded"

  // The webhook body is untrusted, so the charge to refund is taken from the event retrieved from Stripe.
  def verifiedChargeId(
      hook: StripeRefundHook,
      eventType: String,
      eventChargeId: Option[String],
      publicKey: Option[String],
  ): Either[StripeApiError, String] =
    if (eventType != RefundEventType)
      Left(StripeApiError.fromString(s"Unexpected Stripe event type for refund: $eventType", publicKey))
    else
      eventChargeId match {
        case None => Left(StripeApiError.fromString("Stripe refund event does not contain a charge", publicKey))
        case Some(chargeId) if chargeId != hook.data.`object`.id =>
          Left(StripeApiError.fromString("Refund webhook charge does not match the Stripe event", publicKey))
        case Some(chargeId) => Right(chargeId)
      }
}

trait StripeService {

  def validateRefundHook(stripeHook: StripeRefundHook): EitherT[Future, StripeApiError, String]

  def createPaymentIntent(
      data: StripePaymentIntentRequest.CreatePaymentIntent,
  ): EitherT[Future, StripeApiError, PaymentIntent]
  def confirmPaymentIntent(
      request: StripePaymentIntentRequest.ConfirmPaymentIntent,
  ): EitherT[Future, StripeApiError, PaymentIntent]
  def getPaymentIntent(
      paymentIntentId: String,
      publicKey: StripePublicKey,
  ): EitherT[Future, StripeApiError, PaymentIntent]
}

class SingleAccountStripeService(config: StripeAccountConfig)(implicit pool: StripeThreadPool)
    extends StripeService
    with StrictLogging {

  // Don't set the secret API key globally (i.e. Stripe.apiKey = "api_key")
  // since charges in AUD and other currencies (respectively) will be made against different accounts.
  private val requestOptions = RequestOptions.builder().setApiKey(config.secretKey).build()

  def validateRefundHook(stripeHook: StripeRefundHook): EitherT[Future, StripeApiError, String] = {
    Future(Event.retrieve(stripeHook.id, requestOptions)).attemptT
      .leftMap { err =>
        logger.error(
          s"Refund webhook event is not valid. Stripe sent $stripeHook. " +
            s"Attempting to retrieve a matching event gave: ",
          err,
        )
        StripeApiError.fromThrowable(err, Some(config.publicKey))
      }
      .subflatMap { event =>
        val eventChargeId = Try(event.getDataObjectDeserializer.deserializeUnsafe()).toOption.collect {
          case charge: Charge => charge.getId
        }
        StripeRefundValidation
          .verifiedChargeId(stripeHook, event.getType, eventChargeId, Some(config.publicKey))
          .leftMap { error =>
            logger.error(s"Refund webhook does not match the Stripe event ${stripeHook.id}: ${error.message}")
            error
          }
          .map { chargeId =>
            logger.info("Refund webhook event is valid")
            chargeId
          }
      }
  }

  def createPaymentIntent(
      data: StripePaymentIntentRequest.CreatePaymentIntent,
  ): EitherT[Future, StripeApiError, PaymentIntent] = {
    if (model.Currency.isAmountOutOfBounds(data.paymentData.amount, data.paymentData.currency)) {
      Left(StripeApiError.fromString("Amount is outside the allowed range ", Some(config.publicKey))).toEitherT[Future]
    } else
      {
        data.paymentData.stripePaymentMethod match {
          case Some(StripePaymentMethod.StripePaypal) =>
            Future {
              val params = PaymentIntentCreateParams.builder
                .addPaymentMethodType("paypal")
                .setPaymentMethod(data.paymentMethodId)
                .setDescription("Contribution to the Guardian")
                .setAmount((data.paymentData.amount * 100).toLong) // Stripe amount must be in pence
                .setCurrency(data.paymentData.currency.entryName)
                .setReceiptEmail(data.paymentData.email.value)
                .setConfirmationMethod(
                  ConfirmationMethod.AUTOMATIC,
                ) // Paypal has automatic redirection
                .setConfirm(false) // Confirmation happens client side
                .build

              PaymentIntent.create(params, requestOptions)
            }
          case _ =>
            Future {
              val params = PaymentIntentCreateParams.builder
                .addPaymentMethodType("card")
                .setPaymentMethod(data.paymentMethodId)
                .setAmount((data.paymentData.amount * 100).toLong) // Stripe amount must be in pence
                .setCurrency(data.paymentData.currency.entryName)
                .setReceiptEmail(data.paymentData.email.value)
                .setConfirmationMethod(
                  ConfirmationMethod.MANUAL,
                ) // Allows us to do 3DS auth and final confirmation as separate steps
                .setConfirm(true) // If 3DS is not required then it will go ahead and complete the payment
                .build

              PaymentIntent.create(params, requestOptions)
            }
        }

      }.attemptT
        .bimap(
          err => StripeApiError.fromThrowable(err, Some(config.publicKey)),
          paymentIntent => {
            logger.info(
              s"Created Stripe Payment Intent with id ${paymentIntent.getId}, status ${paymentIntent.getStatus}",
            )
            paymentIntent
          },
        )
  }

  def confirmPaymentIntent(
      data: StripePaymentIntentRequest.ConfirmPaymentIntent,
  ): EitherT[Future, StripeApiError, PaymentIntent] = {
    val result = for {
      paymentIntent <- Future(PaymentIntent.retrieve(data.paymentIntentId, requestOptions)).attemptT
      confirmedPaymentIntent <- Future(paymentIntent.confirm(requestOptions)).attemptT
    } yield confirmedPaymentIntent

    result.bimap(
      err => StripeApiError.fromThrowable(err, Some(config.publicKey)),
      paymentIntent => {
        logger.info(s"Confirmed Stripe Payment Intent with id ${paymentIntent.getId}")
        paymentIntent
      },
    )
  }

  def iAmForThisPublicKey(publicKey: StripePublicKey): Boolean = config.publicKey == publicKey.value

  def getPaymentIntent(
      paymentIntentId: String,
      publicKey: StripePublicKey,
  ): EitherT[Future, StripeApiError, PaymentIntent] =
    Future(PaymentIntent.retrieve(paymentIntentId, requestOptions)).attemptT.bimap(
      err => StripeApiError.fromThrowable(err, Some(config.publicKey)),
      identity,
    )
}

// Create charges against out default Stripe account
class DefaultStripeService(config: StripeAccountConfig.Default)(implicit pool: StripeThreadPool)
    extends SingleAccountStripeService(config)

// Create charges against our Australia Stripe account
class AustraliaStripeService(config: StripeAccountConfig.Australia)(implicit pool: StripeThreadPool)
    extends SingleAccountStripeService(config)

// Create charges against our Australia Stripe account
class UnitedStatesStripeService(config: StripeAccountConfig.UnitedStates)(implicit pool: StripeThreadPool)
    extends SingleAccountStripeService(config)

// This provider exists for 2 reasons:
// 1) Customers in Australia who transacted with our DefaultStripeService (in AUD) were paying an international banking
// fee as that account is linked to UK-based bank accounts. So we created a specific Stripe account based in Australia
// enabling it to be attached to an Australian bank account. This meant there is no international banking.
// 2) We created a second Stripe account in the US, attached to a US bank, so that customers in the United States can
// use additional credit cards such as Discover and Diners.
class CountryBasedStripeService(
    default: DefaultStripeService,
    au: AustraliaStripeService,
    us: UnitedStatesStripeService,
)(implicit
    pool: StripeThreadPool,
) extends StripeService
    with StrictLogging {

  private def getAccountForPublicKey(publicKey: StripePublicKey): StripeService =
    Seq(au, us).find(_.iAmForThisPublicKey(publicKey)) getOrElse default

  private def validateRefundHookForUSD(stripeHook: StripeRefundHook): EitherT[Future, StripeApiError, String] =
    us.validateRefundHook(stripeHook) orElse default.validateRefundHook(stripeHook)

  override def createPaymentIntent(
      data: StripePaymentIntentRequest.CreatePaymentIntent,
  ): EitherT[Future, StripeApiError, PaymentIntent] =
    getAccountForPublicKey(data.publicKey).createPaymentIntent(data)

  override def confirmPaymentIntent(
      data: StripePaymentIntentRequest.ConfirmPaymentIntent,
  ): EitherT[Future, StripeApiError, PaymentIntent] =
    getAccountForPublicKey(data.publicKey).confirmPaymentIntent(data)

  override def getPaymentIntent(
      paymentIntentId: String,
      publicKey: StripePublicKey,
  ): EitherT[Future, StripeApiError, PaymentIntent] =
    getAccountForPublicKey(publicKey).getPaymentIntent(paymentIntentId, publicKey)

  override def validateRefundHook(stripeHook: StripeRefundHook): EitherT[Future, StripeApiError, String] = {
    val stripeCurrency = stripeHook.data.`object`.currency.toUpperCase
    Currency.withNameOption(stripeCurrency) match {
      case Some(Currency.AUD) => au.validateRefundHook(stripeHook)
      case Some(Currency.USD) => validateRefundHookForUSD(stripeHook)
      case Some(_) => default.validateRefundHook(stripeHook)
      case None => {
        val errorMessage = s"Invalid currency. $stripeCurrency"
        logger.error(errorMessage)
        Left(StripeApiError.fromString(errorMessage, publicKey = None)).toEitherT[Future]
      }
    }
  }
}

object StripeService {

  def fromStripeConfig(config: StripeConfig)(implicit pool: StripeThreadPool): StripeService = {
    val default = new DefaultStripeService(config.default)
    val au = new AustraliaStripeService(config.au)
    val us = new UnitedStatesStripeService(config.us)
    new CountryBasedStripeService(default, au, us)
  }
}
