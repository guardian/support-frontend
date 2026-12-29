import { originalPriceStrikeThrough } from './LandingProductCardStyles';

export default function LandingPrice({
	discountPriceWithCurrency,
	fullPriceWithCurrency,
	periodNoun,
	promoDuration,
}: {
	discountPriceWithCurrency?: string;
	fullPriceWithCurrency: string;
	periodNoun: string;
	promoDuration?: string;
}) {
	const showDiscountPrice =
		discountPriceWithCurrency &&
		discountPriceWithCurrency !== fullPriceWithCurrency;

	if (showDiscountPrice) {
		return (
			<>
				{discountPriceWithCurrency}
				<small>{`/${periodNoun}`}</small>
				{promoDuration && <small>{` for ${promoDuration}`}</small>}
				<span
					data-testid="original-price"
					css={originalPriceStrikeThrough}
				>{`${fullPriceWithCurrency}/${periodNoun}`}</span>
			</>
		);
	}

	return (
		<>
			{fullPriceWithCurrency}
			<small>/{periodNoun}</small>
		</>
	);
}
