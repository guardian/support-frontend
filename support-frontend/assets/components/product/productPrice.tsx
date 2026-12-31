import { css } from '@emotion/react';
import {
	neutral,
	space,
	textSans12,
	textSans17,
} from '@guardian/source/foundations';

const discountSummaryCss = css`
	display: block;
	${textSans12}
	color: ${neutral[46]};
	text-align: center;
`;

const originalPriceStrikeThrough = css`
	${textSans17}
	color: ${neutral[46]};
	text-decoration: line-through;
	margin-left: ${space[2]}px;
`;

export function ProductPrice({
	discountPriceWithCurrency,
	fullPriceWithCurrency,
	periodNoun,
	promoDuration,
	discountSummary,
}: {
	discountPriceWithCurrency?: string;
	fullPriceWithCurrency: string;
	periodNoun: string;
	promoDuration?: string;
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
				{promoDuration && <small>{` for ${promoDuration}`}</small>}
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
