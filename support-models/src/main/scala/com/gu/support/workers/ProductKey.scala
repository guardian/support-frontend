package com.gu.support.workers

import com.gu.support.catalog.{Collection, FulfilmentOptions, HomeDelivery, NationalDelivery}

/** The product catalog keys which can currently be bought through the checkout. */
sealed abstract class ProductKey(
    val key: String,
    // The value of the GU_CO_COMPLETE cookie's product field, which is read outside this repo and predates the
    // product catalog
    val checkoutCompleteCookieValue: String,
)

object ProductKey {
  case object GuardianAdLite extends ProductKey("GuardianAdLite", "GuardianAdLite")
  case object SupporterPlus extends ProductKey("SupporterPlus", "SupporterPlus")
  case object TierThree extends ProductKey("TierThree", "TierThree")
  case object DigitalSubscription extends ProductKey("DigitalSubscription", "DigitalPack")
  case object Contribution extends ProductKey("Contribution", "Contribution")
  case object GuardianPatron extends ProductKey("GuardianPatron", "Patron")
  case object GuardianWeeklyDomestic extends ProductKey("GuardianWeeklyDomestic", "GuardianWeekly")
  case object GuardianWeeklyRestOfWorld extends ProductKey("GuardianWeeklyRestOfWorld", "GuardianWeekly")
  case object HomeDeliveryNewspaper extends ProductKey("HomeDelivery", "Paper")
  case object NationalDeliveryNewspaper extends ProductKey("NationalDelivery", "Paper")
  case object SubscriptionCard extends ProductKey("SubscriptionCard", "Paper")

  val all: List[ProductKey] = List(
    GuardianAdLite,
    SupporterPlus,
    TierThree,
    DigitalSubscription,
    Contribution,
    GuardianPatron,
    GuardianWeeklyDomestic,
    GuardianWeeklyRestOfWorld,
    HomeDeliveryNewspaper,
    NationalDeliveryNewspaper,
    SubscriptionCard,
  )

  def fromString(key: String): Option[ProductKey] = all.find(_.key == key)

  def paperFulfilmentOptions(productKey: ProductKey): Option[FulfilmentOptions] = productKey match {
    case HomeDeliveryNewspaper => Some(HomeDelivery)
    case NationalDeliveryNewspaper => Some(NationalDelivery)
    case SubscriptionCard => Some(Collection)
    case _ => None
  }
}
