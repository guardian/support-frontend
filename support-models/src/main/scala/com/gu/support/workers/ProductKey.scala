package com.gu.support.workers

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
  case object Patron extends ProductKey("Patron", "Patron")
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
    Patron,
    GuardianWeeklyDomestic,
    GuardianWeeklyRestOfWorld,
    HomeDeliveryNewspaper,
    NationalDeliveryNewspaper,
    SubscriptionCard,
  )

  def fromString(key: String): Option[ProductKey] = all.find(_.key == key)

}
