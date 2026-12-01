import { useFeatureSwitches } from 'contexts/FeatureSwitchesContext';
import { Country } from 'helpers/internationalisation/classes/country';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import {
	isDMCCPrintProduct,
	isPrintProduct,
} from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';

export type DmccLayouts = {
	isDigitalDmcc: boolean;
	isPrintDmcc: boolean;
};
export const useDmccLayout = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): DmccLayouts => {
	const { enableDMCCLayoutDigital, enableDMCCLayoutPrint } =
		useFeatureSwitches();
	const isPrintDmcc =
		Boolean(enableDMCCLayoutPrint) &&
		isDMCCPrintProduct(productKey, ratePlanKey) &&
		Country.detect() === 'GB';
	const isDigitalDmcc =
		Boolean(enableDMCCLayoutDigital) &&
		!isPrintProduct(productKey) &&
		Country.detect() === 'GB';

	return {
		isDigitalDmcc,
		isPrintDmcc,
	};
};
