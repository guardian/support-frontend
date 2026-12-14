package services

import model.PaymentStatus
import model.stripe.{StripeHookData, StripeHookObject, StripeRefundHook}
import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec

class StripeRefundValidationSpec extends AnyWordSpec with Matchers {

  private def hook(chargeId: String) =
    StripeRefundHook("evt_1", PaymentStatus.Refunded, StripeHookData(StripeHookObject(chargeId, "usd")))

  private def verify(chargeId: String, eventType: String, eventChargeId: Option[String]) =
    StripeRefundValidation.verifiedChargeId(hook(chargeId), eventType, eventChargeId, None)

  "StripeRefundValidation.verifiedChargeId" should {

    "return the charge id when the event is a refund for the same charge" in {
      verify("ch_1", "charge.refunded", Some("ch_1")) mustBe Right("ch_1")
    }

    "reject a valid event paired with a different charge id in the body" in {
      verify("ch_other", "charge.refunded", Some("ch_1")).isLeft mustBe true
    }

    "reject an event that is not a refund" in {
      verify("ch_1", "charge.succeeded", Some("ch_1")).isLeft mustBe true
    }

    "reject an event with no charge" in {
      verify("ch_1", "charge.refunded", None).isLeft mustBe true
    }
  }
}
