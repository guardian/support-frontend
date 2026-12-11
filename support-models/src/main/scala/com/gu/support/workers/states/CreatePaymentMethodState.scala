package com.gu.support.workers.states

import com.gu.i18n.Currency
import com.gu.support.acquisitions.{AcquisitionData, CmpConsentSnapshot}

import java.util.UUID
import com.gu.support.promotions.PromoCode
import com.gu.support.workers.{User, _}
import org.joda.time.LocalDate
import com.gu.support.encoding.CustomCodecs.{decodeCurrency, decodeLocalTime, encodeCurrency, encodeLocalTime}

case class CreatePaymentMethodState(
    requestId: UUID,
    user: User,
    giftRecipient: Option[GiftRecipient],
    product: ProductType,
    currency: Currency,
    productInformation: Option[ProductInformation],
    analyticsInfo: AnalyticsInfo,
    paymentFields: PaymentFields,
    firstDeliveryDate: Option[LocalDate],
    appliedPromotion: Option[AppliedPromotion],
    csrUsername: Option[String],
    salesforceCaseId: Option[String],
    acquisitionData: Option[AcquisitionData],
    ipAddress: String,
    userAgent: String,
    similarProductsConsent: Option[Boolean],
    cmpConsentSnapshot: Option[CmpConsentSnapshot] = None,
) extends FailureHandlerState

import com.gu.support.encoding.Codec
import com.gu.support.encoding.Codec._

object CreatePaymentMethodState {
  import com.gu.support.encoding.CustomCodecs.decodeEither
  import com.gu.support.encoding.CustomCodecs.encodeEither
  implicit val codec: Codec[CreatePaymentMethodState] = deriveCodec
}
