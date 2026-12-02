package actions

import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec
import org.scalatestplus.mockito.MockitoSugar.mock
import play.api.http.HeaderNames.CACHE_CONTROL
import play.api.mvc.AnyContent
import play.api.mvc.Results.Ok
import play.api.test.FakeRequest
import play.api.test.Helpers.{header, stubControllerComponents, defaultAwaitTimeout}
import play.filters.csrf.{CSRFAddToken, CSRFCheck, CSRFConfig}

import scala.concurrent.Future

class PrivateActionBuilderTest extends AnyWordSpec with Matchers {
  private val cc = stubControllerComponents()
  private val action = new PrivateActionBuilder(
    mock[CSRFAddToken],
    mock[CSRFCheck],
    CSRFConfig(),
    cc.parsers.defaultBodyParser,
    cc.executionContext,
  )

  "PrivateActionBuilder" should {
    "preserve a checkout response's explicit no-store policy" in {
      val response =
        action.invokeBlock[AnyContent](
          FakeRequest(),
          _ => Future.successful(Ok.withHeaders(CACHE_CONTROL -> "private, no-store")),
        )
      header(CACHE_CONTROL, response) mustBe Some("private, no-store")
    }

    "apply its private cache policy to other responses" in {
      val response =
        action
          .invokeBlock[AnyContent](FakeRequest(), _ => Future.successful(Ok.withHeaders(CACHE_CONTROL -> "max-age=60")))
      header(CACHE_CONTROL, response) mustBe Some("no-cache, private")
    }
  }
}
