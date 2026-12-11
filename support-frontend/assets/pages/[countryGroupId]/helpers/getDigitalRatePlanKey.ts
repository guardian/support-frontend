/* eslint-disable no-fallthrough -- the tsconfig's noFallthroughCasesInSwitch covers this, and unlike this rule it knows when an inner switch is exhaustive */
import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { ContributionType } from 'helpers/contributions';
import type {
	TierProductAndRatePlanKey,
	TierProductKey,
} from 'helpers/productCatalog';

export function getDigitalRatePlanKey(
	supportRegionId: SupportRegionId,
	productKey: TierProductKey,
	contributionType: ContributionType,
): TierProductAndRatePlanKey {
	const maybeTaxExclusive = supportRegionId === SupportRegionId.CA;

	switch (contributionType) {
		case 'ANNUAL':
			switch (productKey) {
				case 'Contribution':
					return { productKey: 'Contribution', ratePlanKey: 'Annual' };
				case 'SupporterPlus':
					return {
						productKey: 'SupporterPlus',
						ratePlanKey: maybeTaxExclusive ? 'AnnualTaxExclusive' : 'Annual',
					};
				case 'DigitalSubscription':
					return {
						productKey: 'DigitalSubscription',
						ratePlanKey: maybeTaxExclusive ? 'AnnualTaxExclusive' : 'Annual',
					};
			}
		case 'MONTHLY':
			switch (productKey) {
				case 'Contribution':
					return { productKey: 'Contribution', ratePlanKey: 'Monthly' };
				case 'SupporterPlus':
					return {
						productKey: 'SupporterPlus',
						ratePlanKey: maybeTaxExclusive ? 'MonthlyTaxExclusive' : 'Monthly',
					};
				case 'DigitalSubscription':
					return {
						productKey: 'DigitalSubscription',
						ratePlanKey: maybeTaxExclusive ? 'MonthlyTaxExclusive' : 'Monthly',
					};
			}
		case 'ONE_OFF':
			throw new Error(
				'getDigitalRatePlanKey called with unexpected contribution type ONE_OFF',
			);
	}
}
