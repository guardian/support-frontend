package controllers

import actions.UserFromAuthCookiesActionBuilder.UserClaims
import actions.{CustomActionBuilders, UserFromAuthCookiesActionBuilder, UserFromAuthCookiesOrAuthServerActionBuilder}
import admin.settings.{AllSettings, AllSettingsProvider, FeatureSwitches, On}
import org.apache.pekko.util.Timeout
import assets.{AssetsResolver, RefPath}
import com.gu.identity.auth.{DefaultAccessClaims, OktaAuthService}
import com.gu.support.config._
import com.gu.support.workers.StripePublicKey
import config.{Identity, MParticleConversionsConfigProvider, RecaptchaConfig, RecaptchaConfigProvider, StringsConfig}
import fixtures.TestCSRFComponents
import io.circe.{Json, JsonObject}
import org.mockito.ArgumentMatchers.any
import org.mockito.Mockito.when
import org.scalatest.EitherValues
import org.scalatest.matchers.must.Matchers
import org.scalatest.wordspec.AnyWordSpec
import org.scalatestplus.mockito.MockitoSugar._
import play.api.mvc.{AnyContent, BodyParser}
import play.api.test.FakeRequest
import play.api.test.CSRFTokenHelper._
import play.api.test.Helpers.{contentAsString, header, status, stubControllerComponents}
import services._
import services.mparticle.MParticleClient
import services.pricing.DefaultPromotionService
import views.EmptyDiv
import cats.effect.IO
import scala.concurrent.{ExecutionContext, Future}
import scala.concurrent.ExecutionContext.Implicits.global
import scala.concurrent.duration._

class ApplicationTest extends AnyWordSpec with Matchers with TestCSRFComponents with EitherValues {

  implicit val timeout: Timeout = Timeout(2.seconds)
  val stage = Stages.DEV

  val parser = mock[BodyParser[AnyContent]]
  val authService = mock[OktaAuthService[IO]]
  val config = mock[Identity]
  val mockAuthActionBuilder = new UserFromAuthCookiesOrAuthServerActionBuilder(
    parser,
    authService,
    config,
    isAuthServerUp = () => Future.successful(true),
  )
  val actionRefiner = new CustomActionBuilders(
    asyncAuthenticationService = mock[AsyncAuthenticationService],
    userFromAuthCookiesOrAuthServerActionBuilder = mockAuthActionBuilder,
    userFromAuthCookiesActionBuilder = mock[UserFromAuthCookiesActionBuilder],
    cc = stubControllerComponents(),
    addToken = csrfAddToken,
    checkToken = csrfCheck,
    csrfConfig = csrfConfig,
    stage = stage,
    featureSwitches = FeatureSwitches(
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
      Some(On),
    ),
    testUsersService = TestUserService("secret"),
  )

  val cachedProductCatalogService = mock[CachedProductCatalogService]
  when(cachedProductCatalogService.get()).thenReturn(JsonObject.singleton("SupporterPlus", Json.obj()))
  val productCatalog = mock[CachedProductCatalogServiceProvider]
  when(productCatalog.fromStage(any, any)).thenReturn(cachedProductCatalogService)

  val assets = mock[AssetsResolver]
  val settingsProvider = mock[AllSettingsProvider]
  val stripeConfigProvider = mock[StripePublicConfigProvider]
  val recaptchaConfigProvider = mock[RecaptchaConfigProvider]
  val payPalConfigProvider = mock[PayPalCompletePaymentsConfigProvider]
  val promotionsProvider = mock[CachedPromotionsServiceProvider]
  val defaultPromotions = mock[DefaultPromotionService]
  val strings = mock[StringsConfig]
  val tickers = mock[TickerService]
  val applicationMock = new Application(
    actionRefiner,
    assets,
    mock[TestUserService],
    stubControllerComponents(),
    stripeConfigProvider,
    stripeConfigProvider,
    recaptchaConfigProvider,
    mock[PaymentAPIService],
    "",
    strings,
    settingsProvider,
    mock[Stage],
    defaultPromotions,
    promotionsProvider,
    productCatalog,
    mock[CachedSalesTaxService],
    "support.thegulocal.com",
    tickers,
    mock[MParticleClient],
    payPalConfigProvider,
    mock[MParticleConversionsConfigProvider],
  )(mock[ExecutionContext])

  "/healthcheck" should {

    "return healthy when the product catalog is populated" in {
      val result = applicationMock.healthcheck.apply(FakeRequest())
      contentAsString(result) mustBe "healthy"
      header("Cache-Control", result) mustBe Some("no-cache, private")
    }

    "return unhealthy when the product catalog is empty" in {
      when(cachedProductCatalogService.get()).thenReturn(JsonObject())
      val result = applicationMock.healthcheck.apply(FakeRequest())
      status(result) mustBe 500
      contentAsString(result) mustBe "no prices in catalog"
      when(cachedProductCatalogService.get()).thenReturn(JsonObject.singleton("SupporterPlus", Json.obj()))
    }

  }

  "oneProductLanding" should {
    val settings = io.circe.parser
      .decode[AllSettings]("""
        {
          "switches": {
            "oneOffPaymentMethods": {},
            "recurringPaymentMethods": {},
            "subscriptionsSwitches": {},
            "featureSwitches": {},
            "campaignSwitches": {},
            "recaptchaSwitches": {}
          },
          "contributionTypes": {
            "GBPCountries": [], "UnitedStates": [], "EURCountries": [], "International": [],
            "Canada": [], "AUDCountries": [], "NZDCountries": []
          },
          "metricUrl": "",
          "landingPageTests": [],
          "checkoutNudgeTests": [],
          "oneTimeCheckoutTests": [],
          "studentLandingPageTests": [],
          "banditData": [],
          "productsWithThankYouOnboarding": []
        }
      """)
      .value

    "render a landing page for Supporter Plus with or without a rate plan" in {
      when(settingsProvider.getAllSettings()).thenReturn(settings)
      when(assets.apply(any[RefPath])).thenReturn("/assets/test")
      when(assets.apply(any[String])).thenReturn("/assets/test")
      when(assets.getSsrCacheContentsAsHtml(any, any, any)).thenReturn(EmptyDiv("landing"))
      when(config.signedInCookieName).thenReturn("GU_U")
      when(config.idTokenCookieName).thenReturn("ID_TOKEN")
      when(config.accessTokenCookieName).thenReturn("ACCESS_TOKEN")
      val stripeKey = StripePublicKey.get("pk_test_placeholder")
      val stripeConfig = StripePublicConfig(stripeKey, stripeKey, stripeKey, stripeKey)
      when(stripeConfigProvider.get(any[Boolean])).thenReturn(stripeConfig)
      when(recaptchaConfigProvider.get(any[Boolean])).thenReturn(RecaptchaConfig("", ""))
      when(payPalConfigProvider.get(any[Boolean])).thenReturn(PayPalCompletePaymentsConfig("", "", ""))
      when(defaultPromotions.allPromoCodes).thenReturn(Nil)
      val promotions = mock[CachedPromotionsService]
      when(promotions.getActive(any)).thenReturn(Nil)
      when(promotionsProvider.forUser(any[Boolean])).thenReturn(promotions)
      when(strings.contributionsLandingDescription).thenReturn(Some("Support the Guardian"))
      when(tickers.getTickers()).thenReturn(None)

      Seq(
        "/uk/landing?product=SupporterPlus",
        "/uk/landing?product=SupporterPlus&ratePlan=Annual",
      ).foreach { uri =>
        val request = FakeRequest("GET", uri).withCSRFToken
        val result = applicationMock.oneProductLanding("uk", Some("SupporterPlus")).apply(request)
        status(result) mustBe 200
        val html = contentAsString(result)
        html must include("Support the Guardian")
        html must include("https://support.theguardian.com/landing?product=SupporterPlus")
        html must not include "Support the Guardian | Checkout"
      }
    }

    "return a 404 for missing or unsupported products" in {
      when(settingsProvider.getAllSettings()).thenReturn(settings)
      when(assets.apply(any[RefPath])).thenReturn("/assets/test")
      when(assets.apply(any[String])).thenReturn("/assets/test")

      Seq(None, Some(""), Some("DigitalSubscription")).foreach { product =>
        val result = applicationMock.oneProductLanding("uk", product).apply(FakeRequest("GET", "/uk/landing"))
        status(result) mustBe 404
        contentAsString(result) must include("error-404-page")
      }
    }
  }

  val productCatalogJson = io.circe.parser
    .parse("""
  {
    "SupporterPlus": {
			"ratePlans": {
				"Annual": {
					"id": "???",
					"billingPeriod": "Annual",
					"pricing": {
						"GBP": 120,
						"USD": 150
					},
					"charges": {
						"Subscription": { "id": "???" }
					}
				},
				"Monthly": {
					"id": "???",
					"billingPeriod": "Month",
					"pricing": {
						"GBP": 12,
						"USD": 15
					},
					"charges": {
						"Subscription": { "id": "???" }
					}
				}
			}
		}
  }
  """)
    .value
    .asObject
    .get

  "getProductParamsFromContributionParams" should {
    "return return Contribution if selected-amount is < SupporterPlus.Monthly.GBP price" in {
      val (product, ratePlan, maybeContributionAmount) = applicationMock.getProductParamsFromContributionParams(
        "uk",
        productCatalogJson,
        Map(
          "selected-contribution-type" -> Seq("monthly"),
          "selected-amount" -> Seq("10"),
        ),
      )
      assert(product === "Contribution")
      assert(ratePlan === "Monthly")
      assert(maybeContributionAmount === Some(10))
    }
    "return return SupporterPlus if selected-amount is >= SupporterPlus.Monthly.GBP price" in {
      val (product, ratePlan, maybeContributionAmount) = applicationMock.getProductParamsFromContributionParams(
        "uk",
        productCatalogJson,
        Map(
          "selected-contribution-type" -> Seq("monthly"),
          "selected-amount" -> Seq("14"),
        ),
      )
      assert(product === "SupporterPlus")
      assert(ratePlan === "Monthly")
      assert(maybeContributionAmount === None)
    }
    "return return SupporterPlus if selected-amount is >= SupporterPlus.Annual.GBP price" in {
      val (product, ratePlan, maybeContributionAmount) = applicationMock.getProductParamsFromContributionParams(
        "uk",
        productCatalogJson,
        Map(
          "selected-contribution-type" -> Seq("annual"),
          "selected-amount" -> Seq("140"),
        ),
      )
      assert(product === "SupporterPlus")
      assert(ratePlan === "Annual")
      assert(maybeContributionAmount === None)
    }
    "return return Contribution if selected-amount is < SupporterPlus.Annual.USD price" in {
      val (product, ratePlan, maybeContributionAmount) = applicationMock.getProductParamsFromContributionParams(
        "us",
        productCatalogJson,
        Map(
          "selected-contribution-type" -> Seq("annual"),
          "selected-amount" -> Seq("110"),
        ),
      )
      assert(product === "Contribution")
      assert(ratePlan === "Annual")
      assert(maybeContributionAmount === Some(110))
    }
    "return return SupporterPlus if selected-amount is >= SupporterPlus.Annual.USD price" in {
      val (product, ratePlan, maybeContributionAmount) = applicationMock.getProductParamsFromContributionParams(
        "us",
        productCatalogJson,
        Map(
          "selected-contribution-type" -> Seq("annual"),
          "selected-amount" -> Seq("150"),
        ),
      )
      assert(product === "SupporterPlus")
      assert(ratePlan === "Annual")
      assert(maybeContributionAmount === None)
    }
  }
}
