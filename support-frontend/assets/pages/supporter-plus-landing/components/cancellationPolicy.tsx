import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { getCancellationPolicy } from 'helpers/productPrice/cancellationPolicies';

interface CancellationPolicyProps {
	productAndRatePlan: ActiveProductAndRatePlanKey;
	promotion?: PromoWithCatalogInformation;
}
export function CancellationPolicy({
	productAndRatePlan,
	promotion,
}: CancellationPolicyProps): JSX.Element | null {
	const policy = getCancellationPolicy(productAndRatePlan, promotion);
	return policy ? <p>{policy}</p> : null;
}
