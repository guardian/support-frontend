import { render } from '@testing-library/react';
import { parseProductAndRatePlanKeyOnly } from 'helpers/parseProductAndRatePlanKey';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { OrderSummaryTsAndCsDmcca } from './orderSummmaryTsAndCsDmcc';

// Mock a specific date as includes copy that contains the delivery date
const mockDate = new Date('2026-11-25');
beforeAll(() => {
	jest.useFakeTimers().setSystemTime(mockDate);
});
afterAll(() => {
	jest.useRealTimers();
});
const expectSummaryTsAndCs = (summaryTsAndCs: JSX.Element | null) => {
	const { container } = render(summaryTsAndCs);
	expect(container.textContent).toMatchSnapshot();
};

describe('orderSummaryTs&Cs Dmcc Snapshot comparison', () => {
	type OrderSummaryTestParams = [
		ActiveProductKey,
		ActiveRatePlanKey,
		string | undefined,
		Date | undefined,
	];

	const orderSummaryProductKeys: OrderSummaryTestParams[] = [
		['SupporterPlus', 'Monthly', undefined, undefined],
		['DigitalSubscription', 'Annual', undefined, undefined],
		['GuardianWeeklyDomestic', 'MonthlyPlus', undefined, undefined],
		['GuardianWeeklyDomestic', 'QuarterlyPlus', undefined, undefined],
		['GuardianWeeklyDomestic', 'AnnualPlus', undefined, undefined],
		['GuardianWeeklyDomestic', 'ThreeMonthGift', undefined, undefined],
		['GuardianWeeklyDomestic', 'ThreeMonthGift', undefined, mockDate],
		['SubscriptionCard', 'WeekendPlus', 'weekend', undefined],
		['SubscriptionCard', 'Sunday', 'Observer', undefined],
		['HomeDelivery', 'SixdayPlus', 'six day', undefined],
		['HomeDelivery', 'Sunday', 'Observer', undefined],
		['NationalDelivery', 'SixdayPlus', 'six day', undefined],
	];
	it.each(orderSummaryProductKeys)(
		`dmcca orderSummaryTs&Cs render product:%s/ratePlan:%s correctly (%s)`,
		(
			paymentProductKey,
			activeRatePlanKey,
			ratePlanDescription,
			weeklyDeliveryDate,
		) => {
			expectSummaryTsAndCs(
				<OrderSummaryTsAndCsDmcca
					productAndRatePlan={parseProductAndRatePlanKeyOnly(
						paymentProductKey,
						activeRatePlanKey,
					)}
					ratePlanDescription={ratePlanDescription}
					weeklyGiftDeliveryDate={weeklyDeliveryDate}
				/>,
			);
		},
	);
});
