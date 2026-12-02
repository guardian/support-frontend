package model.stripe

import io.circe.generic.semiauto._
import io.circe.Encoder
import model.UserType.UserType

sealed trait StripePaymentIntentsApiResponse

object StripePaymentIntentsApiResponse {
  case class Success(userType: Option[UserType], transactionId: Option[String] = None)
      extends StripePaymentIntentsApiResponse

  case class RequiresAction(clientSecret: String) extends StripePaymentIntentsApiResponse

  case class RequiresConfirmation(clientSecret: String, paymentIntentId: String) extends StripePaymentIntentsApiResponse

  implicit val successEncoder: Encoder.AsObject[Success] = deriveEncoder[Success]
  implicit val requiresActionEncoder: Encoder.AsObject[RequiresAction] = deriveEncoder[RequiresAction]
  implicit val requiresConfirmationEncoder: Encoder.AsObject[RequiresConfirmation] = deriveEncoder[RequiresConfirmation]
}
