package com.gu.support.catalog

/** Mirrors the product families in the TypeScript product catalog's `productFamilyMapping`. */
sealed trait ProductFamily

object ProductFamily {
  case object GuardianAdLite extends ProductFamily
  case object SupporterPlus extends ProductFamily
  case object TierThree extends ProductFamily
  case object DigitalSubscription extends ProductFamily
  case object Contribution extends ProductFamily
  case object Patron extends ProductFamily
  case object GuardianWeekly extends ProductFamily
  case object Newspaper extends ProductFamily
}
