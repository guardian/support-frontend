import { css } from '@emotion/react';
import {
	brand,
	neutral,
	space,
	textSans15,
} from '@guardian/source/foundations';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { isObserverProduct } from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';
import { CancellationPolicy } from './cancellationPolicy';
import { ObserverPolicy } from './observerPolicy';
import PreContractLink from './preContractLink';
import { PriceRisePolicy } from './priceRisePolicy';
import { RenewalTermPolicy } from './renewalTermPolicy';

const containerSummaryTsCs = css`
	margin-top: ${space[5]}px;
	border-radius: ${space[2]}px;
	background-color: ${neutral[97]};
	padding: ${space[3]}px;
	& p {
		${textSans15};
		color: ${neutral[7]};
	}
	p:last-child {
		margin-top: ${space[3]}px;
	}
	p:first-child {
		margin-top: 0;
	} // dependent on product and rateplan this could be renewal terms or cancellation
	p:not(:first-child):not(:last-child) {
		margin-top: ${space[2]}px;
	}
	& a {
		color: ${brand[500]};
	}
`;

export interface PreContractInformationProps {
	productAndRatePlan: ActiveProductAndRatePlanKey;
	amount: number;
	contribution?: number;
	promotion?: PromoWithCatalogInformation;
}
export function PreContractInformation({
	productAndRatePlan,
	amount,
	promotion,
	contribution,
}: PreContractInformationProps): JSX.Element {
	const { productKey, ratePlanKey } = productAndRatePlan;
	const isObserver = isObserverProduct(productKey, ratePlanKey);

	return (
		<div css={containerSummaryTsCs}>
			{isObserver ? (
				<ObserverPolicy
					productKey={productKey}
					amount={amount}
					promotion={promotion}
				/>
			) : (
				<>
					<RenewalTermPolicy
						productKey={productKey}
						ratePlanKey={ratePlanKey}
						amount={amount}
						contribution={contribution}
						promotion={promotion}
					/>
					<CancellationPolicy
						productAndRatePlan={productAndRatePlan}
						promotion={promotion}
					/>
					<PriceRisePolicy productKey={productKey} ratePlanKey={ratePlanKey} />
				</>
			)}
			<PreContractLink productKey={productKey} ratePlanKey={ratePlanKey} />
		</div>
	);
}
