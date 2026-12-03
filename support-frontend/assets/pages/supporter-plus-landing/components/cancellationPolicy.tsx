import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { getCancellationPolicy } from 'helpers/productPrice/cancellationPolicies';

interface CancellationPolicyProps {
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
}
export function CancellationPolicy({
	productKey,
	ratePlanKey,
}: CancellationPolicyProps): JSX.Element | null {
	const policy = getCancellationPolicy(productKey, ratePlanKey);
	return policy ? <p>{policy}</p> : null;
}
