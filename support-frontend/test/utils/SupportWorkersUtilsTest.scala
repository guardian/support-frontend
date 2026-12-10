package utils

import com.gu.i18n.{Country, Currency}
import com.gu.support.acquisitions.{AbTest, AcquisitionData, OphanIds, QueryParameter, ReferrerAcquisitionData}
import com.gu.support.workers.states.{AnalyticsInfo, CreatePaymentMethodState}
import com.gu.support.workers.{
  Address,
  DigitalPack,
  DirectDebitPaymentFields,
  Monthly,
  PayPalCompletePaymentsPaymentFields,
  PayPalCompletePayments,
  PaymentFields,
  ProductInformation,
  StripePaymentFields,
  User,
}
import org.scalatest.flatspec.AnyFlatSpec
import org.scalatest.matchers.should.Matchers

import java.util.UUID

class SupportWorkersUtilsTest extends AnyFlatSpec with Matchers {
  "buildExecutionName" should "include the TestUser prefix when it's a test user" in {
    val state =
      SupportWorkersUtilsTestData.generateState(
        paymentFields = PayPalCompletePaymentsPaymentFields("fake-token", "test@example.com"),
        isTestUser = true,
      )

    val name = SupportWorkersUtils.buildExecutionName(state = state)

    name should be("TestUser-Monthly-DigitalPack-GBP-PayPalCompletePayments")
  }

  it should "not include the TestUser prefix when it's a not test user" in {
    val state =
      SupportWorkersUtilsTestData.generateState(
        paymentFields = PayPalCompletePaymentsPaymentFields("fake-token", "test@example.com"),
        isTestUser = false,
      )

    val name = SupportWorkersUtils.buildExecutionName(state = state)

    name should be("Monthly-DigitalPack-GBP-PayPalCompletePayments")
  }
}

object SupportWorkersUtilsTestData {
  def generateAcquisitionData(abTests: Set[AbTest] = Set.empty): Option[AcquisitionData] = {
    Some(
      AcquisitionData(
        ophanIds = OphanIds(
          pageviewId = None,
          browserId = None,
        ),
        supportAbTests = abTests,
        referrerAcquisitionData = ReferrerAcquisitionData(
          campaignCode = None,
          referrerPageviewId = None,
          referrerUrl = None,
          componentId = None,
          componentType = None,
          source = None,
          abTests = None,
          queryParameters = None,
          hostname = None,
          gaClientId = None,
          userAgent = None,
          ipAddress = None,
          labels = None,
        ),
      ),
    )
  }

  def generateState(
      paymentFields: PaymentFields,
      isTestUser: Boolean,
      acquisitionData: Option[AcquisitionData] = None,
  ) = {
    CreatePaymentMethodState(
      requestId = UUID.fromString("f7651338-5d94-4f57-85fd-262030de9ad5"),
      user = User(
        id = "111222",
        primaryEmailAddress = "example@theguardian.com",
        title = None,
        firstName = "A",
        lastName = "B",
        billingAddress = Address(None, None, None, None, None, Country.UK),
        isTestUser = isTestUser,
      ),
      giftRecipient = None,
      product = DigitalPack(Currency.GBP, Monthly),
      currency = Currency.GBP,
      productInformation = Some(ProductInformation("DigitalSubscription", "Monthly", None, None, None, None, None)),
      analyticsInfo = AnalyticsInfo(false, PayPalCompletePayments),
      paymentFields = paymentFields,
      firstDeliveryDate = None,
      appliedPromotion = None,
      csrUsername = None,
      salesforceCaseId = None,
      acquisitionData = acquisitionData,
      ipAddress = "127.0.0.1",
      userAgent = "TestAgent",
      similarProductsConsent = None,
    )
  }
}
