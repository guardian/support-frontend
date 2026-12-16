import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { getRenewalTermPolicy } from 'helpers/productPrice/renewalTermPolicies';

interface RenewalTermPolicyProps {
	productAndRatePlan: ActiveProductAndRatePlanKey;
	amount: number;
	contribution?: number;
	promotion?: PromoWithCatalogInformation;
}
export function RenewalTermPolicy({
	productAndRatePlan,
	amount,
	contribution,
	promotion,
}: RenewalTermPolicyProps): JSX.Element | null {
	const policy = getRenewalTermPolicy(
		productAndRatePlan,
		amount,
		promotion,
		contribution,
	);

	if (!policy) {
		return null;
	}

	return <p>{policy}</p>;
}
