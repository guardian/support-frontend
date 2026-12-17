package model.directdebit

import io.circe.generic.JsonCodec

@JsonCodec case class CheckDirectDebitDetailsData(
    accountNumber: String,
    sortCode: String,
)

object CheckDirectDebitDetailsData {
  // Built explicitly rather than from the case class, so that bank details (and any field added later) are never logged
  val logSummary: CheckDirectDebitDetailsData => String =
    _ => "CheckDirectDebitDetailsData(accountNumber = [redacted], sortCode = [redacted])"
}

@JsonCodec case class CheckDirectDebitDetailsResponse(
    accountValid: Boolean,
    goCardlessStatusCode: Option[Int], // this allows the consumer to understand things like rate limiting (code: 429)
)

object CheckDirectDebitDetailsResponse {

  def apply(accountValid: Boolean): CheckDirectDebitDetailsResponse =
    new CheckDirectDebitDetailsResponse(accountValid, None)

}
