import {
	discountSummaryCss,
	originalPriceStrikeThrough,
} from 'components/product/productCardStyles';

export default function LandingPrice({
	discountPriceWithCurrency,
	fullPriceWithCurrency,
	periodNoun,
	discountSummary,
}: {
	discountPriceWithCurrency?: string;
	fullPriceWithCurrency: string;
	periodNoun: string;
	discountSummary?: string;
}) {
	const showDiscountPrice =
		discountPriceWithCurrency &&
		discountPriceWithCurrency !== fullPriceWithCurrency;

	if (showDiscountPrice) {
		return (
			<>
				{discountPriceWithCurrency}
				<small>{`/${periodNoun}`}</small>
				<span
					data-testid="original-price"
					css={originalPriceStrikeThrough}
				>{`${fullPriceWithCurrency}/${periodNoun}`}</span>
				{discountSummary && (
					<span css={discountSummaryCss}>{discountSummary}</span>
				)}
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
