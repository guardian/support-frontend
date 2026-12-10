package model

import com.stripe.exception.InvalidRequestException
import com.stripe.model.StripeError
import model.stripe.StripeApiError
import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec

class CheckoutErrorResponseSpec extends AnyWordSpec with Matchers {

  private def invalidRequestError(code: String, statusCode: Int): StripeApiError = {
    val exception = new InvalidRequestException("Stripe error", "payment_method", "req_123", code, statusCode, null)
    exception.setStripeError(new StripeError())
    StripeApiError.fromStripeException(exception, publicKey = None)
  }

  "CheckoutErrorResponse.fromStripeApiError" should {

    "return a 400 when Stripe can't find the payment method or payment intent" in {
      val response = CheckoutErrorResponse.fromStripeApiError(invalidRequestError("resource_missing", 404))

      response.statusCode mustBe 400
    }

    "return a 500 for other invalid request errors" in {
      val response = CheckoutErrorResponse.fromStripeApiError(invalidRequestError("parameter_unknown", 400))

      response.statusCode mustBe 500
    }
  }
}
