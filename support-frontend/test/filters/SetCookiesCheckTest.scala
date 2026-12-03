package filters

import org.apache.pekko.stream.Materializer
import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec
import org.scalatestplus.mockito.MockitoSugar.mock
import play.api.http.HeaderNames.CACHE_CONTROL
import play.api.mvc.Results.Ok
import play.api.test.FakeRequest
import play.api.test.Helpers.{await, defaultAwaitTimeout}

import scala.concurrent.{ExecutionContext, Future}

class SetCookiesCheckTest extends AnyWordSpec with Matchers {
  private implicit val mat: Materializer = mock[Materializer]
  private implicit val ec: ExecutionContext = ExecutionContext.global
  private val filter = new SetCookiesCheck
  private val request = FakeRequest("GET", "/support-workers/status")
  private val response = Ok.withSession("checkout" -> "test")

  "SetCookiesCheck" should {
    "allow a checkout response with cookies and a private no-store policy" in {
      val privateResponse = response.withHeaders(CACHE_CONTROL -> "private, no-store")
      await(filter(_ => Future.successful(privateResponse))(request)) mustBe privateResponse
    }

    "allow the existing private no-cache policy" in {
      val privateResponse = response.withHeaders(CACHE_CONTROL -> "no-cache, private")
      await(filter(_ => Future.successful(privateResponse))(request)) mustBe privateResponse
    }

    "reject responses that set cookies and can be cached" in {
      val publicResponse = response.withHeaders(CACHE_CONTROL -> "public, max-age=60")
      val error = await(filter(_ => Future.successful(publicResponse))(request).failed).getCause
      error mustBe an[AssertionError]
      error.getMessage must include("Response sets cookies")
    }
  }
}
