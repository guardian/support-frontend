import { render } from '@testing-library/react';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { OrderSummaryTsAndCsDmcca } from './orderSummmaryTsAndCsDmcc';

// Mock a specific date as includes copy that contains the delivery date
const mockDate = new Date('2026-11-25');
const mockWeeklyCopy =
	'Your first issue of Guardian Weekly will be Friday, December 4, 2026. Please allow 1 to 7 days after your start date for your magazine to arrive, depending on national post services.Your digital benefits will start today.';
const mockSubscriptionCopy =
	'Your physical subscription card will be delivered to your door by Saturday, December 5, 2026, for you to collect in store the first newspaper edition you are entitled to in your weekend subscription.Your digital benefits will start today.';
const mockDeliveryCopy =
	'You will receive your first newspaper delivery on Saturday, November 28, 2026 as part of your six day subscription.Your digital benefits will start today.';
const mockObserverSubscriptionCopy =
	'Your subscription card will arrive by Sunday, December 6, 2026. Use it to collect your newspaper in store.';
const mockObserverDeliveryCopy =
	'You will receive your first newspaper delivery on Sunday, November 29, 2026 as part of your Observer subscription.';
const mockWeeklyGiftCopy =
	'Your Guardian Weekly gift subscription will start on Wednesday, November 25, 2026. The recipient should receive their first magazine 1 - 7 days after this issue date, depending on national post services.';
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
		['NationalDelivery', 'Sunday', 'Observer', undefined],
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
					productKey={paymentProductKey}
					ratePlanKey={activeRatePlanKey}
					ratePlanDescription={ratePlanDescription}
					weeklyGiftDeliveryDate={weeklyDeliveryDate}
				/>,
			);
		},
	);
});
