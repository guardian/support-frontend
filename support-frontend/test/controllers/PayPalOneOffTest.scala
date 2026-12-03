package controllers

import actions.CustomActionBuilders
import admin.settings.AllSettingsProvider
import assets.AssetsResolver
import org.scalatestplus.mockito.MockitoSugar.mock
import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec
import play.api.test.FakeRequest
import play.api.mvc.Session
import play.api.test.Helpers.stubControllerComponents
import services.{PayPalSuccess, PaymentAPIService, TestUserService}

import scala.concurrent.ExecutionContext

class PayPalOneOffTest extends AnyWordSpec with Matchers {
  "A confirmed PayPal return" should {
    "bind the captured transaction ID to the attempt in the signed session" in {
      val controller = new PayPalOneOff(
        mock[CustomActionBuilders],
        mock[AssetsResolver],
        mock[TestUserService],
        stubControllerComponents(),
        mock[PaymentAPIService],
        mock[AllSettingsProvider],
      )(ExecutionContext.global)

      val result = controller.resultFromPaypalSuccess(PayPalSuccess(None, Some("ch_123")), "uk", "thank-you", "pi_123")(
        FakeRequest(),
      )

      val location = new java.net.URI(result.header.headers("Location"))
      location.getPath mustBe "/uk/thank-you"
      location.getQuery mustBe "paymentReference=pi_123"

      val successfulRequest = FakeRequest("GET", location.toString)
        .withSession(result.newSession.getOrElse(Session()).data.toSeq: _*)
      PayPalOneOff.confirmation(successfulRequest) mustBe
        Some(Map("paymentReference" -> "pi_123", "transactionId" -> "ch_123"))
      PayPalOneOff.confirmation(FakeRequest("GET", location.toString + "&transactionId=unverified")) mustBe None
      PayPalOneOff.confirmation(
        FakeRequest("GET", "/uk/thank-you?paymentReference=other")
          .withSession(successfulRequest.session.data.toSeq: _*),
      ) mustBe None
    }
  }
}
