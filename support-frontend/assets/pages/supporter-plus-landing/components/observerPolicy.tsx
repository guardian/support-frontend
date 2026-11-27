import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';

export function ObserverPolicy({
	promotion,
	amount,
}: {
	amount: number;
	promotion?: PromoWithCatalogInformation;
}): JSX.Element {
	return (
		<>
			<p>
				Your Observer digital & print subscription renews automatically every
				month until you cancel. This is a rolling monthly contract. Pay £$
				{amount}/month for X [month/months], then £X/month from [insert date],
				unless you cancel. There's no minimum term.
			</p>
			<p>
				We may increase the price in future. If we do, we'll email you at least
				30 days before it changes.
			</p>
			<p>
				You can cancel your subscription at any point in your account or by
				calling +44 (0) 330 333 6765. You don't need to give notice: your
				subscription ends at the end of the month you've paid for.
			</p>
			<p>
				We'll send you an email reminder every 6 months, and 7 days before your
				next payment.
			</p>
			<p>
				You can cancel for a full refund within 14 days of signing up or within
				14 days of your first newspaper, whichever is later. Follow this link to
				find out more about your cancellation rights.
			</p>
		</>
	);
}
