import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { isGuardianWeeklyGiftProduct } from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';

interface PriceRisePolicyProps {
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
}
export function PriceRisePolicy({
	productKey,
	ratePlanKey,
}: PriceRisePolicyProps): JSX.Element | null {
	const isContribution = productKey === 'Contribution';
	const isStudentOneYearRatePlan = ratePlanKey === 'OneYearStudent'; // TODO: UTS Students
	const isWeeklyGift = isGuardianWeeklyGiftProduct(productKey, ratePlanKey);

	if (isStudentOneYearRatePlan || isContribution || isWeeklyGift) {
		return null;
	}
	return (
		<p>
			We may change the subscription price in the future by giving 30 days'{' '}
			notice. Changes will apply from the next billing period.
		</p>
	);
}
