package com.gu.support.workers

import com.gu.support.paperround.AgentId
import org.scalatest.flatspec.AnyFlatSpec
import org.scalatest.matchers.should.Matchers

class ProductInformationSpec extends AnyFlatSpec with Matchers {
  private def productInformation(product: String = "HomeDelivery", deliveryAgent: Option[BigDecimal] = None) =
    ProductInformation(product, "Everyday", None, deliveryAgent, None, None, None)

  "deliveryAgentId" should "convert a whole number" in {
    productInformation(deliveryAgent = Some(BigDecimal(123))).deliveryAgentId shouldBe Some(AgentId(123))
  }

  it should "reject a fractional agent id rather than truncating it" in {
    productInformation(deliveryAgent = Some(BigDecimal("123.5"))).deliveryAgentId shouldBe None
  }

  "productKey" should "recognise the Patron catalog key and keep the legacy cookie value" in {
    val key = productInformation(product = "Patron").productKey
    key shouldBe Some(ProductKey.Patron)
    key.map(_.checkoutCompleteCookieValue) shouldBe Some("Patron")
  }

  "checkoutCompleteCookieValue" should "map every catalog key to its legacy product name" in {
    val expected = Map(
      "GuardianAdLite" -> "GuardianAdLite",
      "SupporterPlus" -> "SupporterPlus",
      "TierThree" -> "TierThree",
      "DigitalSubscription" -> "DigitalPack",
      "Contribution" -> "Contribution",
      "Patron" -> "Patron",
      "GuardianWeeklyDomestic" -> "GuardianWeekly",
      "GuardianWeeklyRestOfWorld" -> "GuardianWeekly",
      "HomeDelivery" -> "Paper",
      "NationalDelivery" -> "Paper",
      "SubscriptionCard" -> "Paper",
    )
    ProductKey.all.map(k => k.key -> k.checkoutCompleteCookieValue).toMap shouldBe expected
  }
}
