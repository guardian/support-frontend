import type { CountryCode } from '@modules/internationalisation/country';
import { useFeatureSwitches } from 'contexts/FeatureSwitchesContext';
import { Country } from 'helpers/internationalisation/classes/country';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { useDmccLayout } from './useDMCCLayout';

jest.mock('contexts/FeatureSwitchesContext', () => ({
	__esModule: true,
	useFeatureSwitches: jest.fn(),
}));

const useFeatureSwitchesMock = jest.mocked(useFeatureSwitches);

describe('useDMCCLayout (Print & Digital)', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	it.each`
		country | productKey                     | ratePlanKey       | enableDMCCLayoutDigital | expected
		${'GB'} | ${'GuardianAdLite'}            | ${'Monthly'}      | ${true}                 | ${true}
		${'GB'} | ${'Contribution'}              | ${'Annual'}       | ${true}                 | ${true}
		${'GB'} | ${'SupporterPlus'}             | ${'Monthly'}      | ${true}                 | ${true}
		${'GB'} | ${'SupporterPlus'}             | ${'Monthly'}      | ${false}                | ${false}
		${'GB'} | ${'DigitalSubscription'}       | ${'Monthly'}      | ${true}                 | ${true}
		${'GB'} | ${'GuardianWeeklyDomestic'}    | ${'MonthlyPlus'}  | ${true}                 | ${false}
		${'US'} | ${'GuardianWeeklyDomestic'}    | ${'MonthlyPlus'}  | ${true}                 | ${false}
		${'GB'} | ${'GuardianWeeklyRestOfWorld'} | ${'MonthlyPlus'}  | ${true}                 | ${false}
		${'US'} | ${'GuardianWeeklyRestOfWorld'} | ${'MonthlyPlus'}  | ${true}                 | ${false}
		${'GB'} | ${'HomeDelivery'}              | ${'SaturdayPlus'} | ${true}                 | ${false}
		${'GB'} | ${'NationalDelivery'}          | ${'SaturdayPlus'} | ${true}                 | ${false}
		${'GB'} | ${'SubscriptionCard'}          | ${'SaturdayPlus'} | ${true}                 | ${false}
		${'US'} | ${'SupporterPlus'}             | ${'Monthly'}      | ${true}                 | ${false}
		${'US'} | ${'SupporterPlus'}             | ${'Monthly'}      | ${false}                | ${false}
		${'IE'} | ${'SupporterPlus'}             | ${'Monthly'}      | ${true}                 | ${false}
		${'AU'} | ${'SupporterPlus'}             | ${'Monthly'}      | ${true}                 | ${false}
	`(
		'enableDMCCLayoutDigital should return $expected for country:$country productKey:$productKey, ratePlan:$ratePlanKey',
		({
			country,
			productKey,
			ratePlanKey,
			enableDMCCLayoutDigital,
			expected,
		}) => {
			useFeatureSwitchesMock.mockReturnValue({
				enableDMCCLayoutDigital: enableDMCCLayoutDigital as boolean,
			} as ReturnType<typeof useFeatureSwitches>);
			jest.spyOn(Country, 'detect').mockReturnValue(country as CountryCode);
			expect(
				useDmccLayout(
					productKey as ActiveProductKey,
					ratePlanKey as ActiveRatePlanKey,
				).isDigitalDmcc,
			).toBe(expected);
		},
	);

	it.each`
		country | productKey                     | ratePlanKey        | enableDMCCLayoutPrint | expected
		${'GB'} | ${'GuardianAdLite'}            | ${'Monthly'}       | ${true}               | ${false}
		${'GB'} | ${'Contribution'}              | ${'Annual'}        | ${true}               | ${false}
		${'GB'} | ${'SupporterPlus'}             | ${'Monthly'}       | ${true}               | ${false}
		${'GB'} | ${'DigitalSubscription'}       | ${'Monthly'}       | ${true}               | ${false}
		${'GB'} | ${'GuardianWeeklyDomestic'}    | ${'MonthlyPlus'}   | ${true}               | ${true}
		${'GB'} | ${'GuardianWeeklyDomestic'}    | ${'MonthlyPlus'}   | ${false}              | ${false}
		${'GB'} | ${'HomeDelivery'}              | ${'WeekendPlus'}   | ${true}               | ${true}
		${'GB'} | ${'NationalDelivery'}          | ${'WeekendPlus'}   | ${true}               | ${true}
		${'GB'} | ${'SubscriptionCard'}          | ${'WeekendPlus'}   | ${true}               | ${true}
		${'GB'} | ${'GuardianWeeklyRestOfWorld'} | ${'QuarterlyPlus'} | ${true}               | ${false}
		${'US'} | ${'GuardianWeeklyRestOfWorld'} | ${'MonthlyPlus'}   | ${true}               | ${false}
		${'US'} | ${'GuardianWeeklyRestOfWorld'} | ${'MonthlyPlus'}   | ${false}              | ${false}
		${'IE'} | ${'GuardianWeeklyRestOfWorld'} | ${'QuarterlyPlus'} | ${true}               | ${false}
		${'AU'} | ${'GuardianWeeklyRestOfWorld'} | ${'AnnualPlus'}    | ${true}               | ${false}
		${'US'} | ${'GuardianWeeklyDomestic'}    | ${'MonthlyPlus'}   | ${true}               | ${false}
		${'US'} | ${'GuardianWeeklyDomestic'}    | ${'MonthlyPlus'}   | ${false}              | ${false}
		${'IE'} | ${'GuardianWeeklyDomestic'}    | ${'QuarterlyPlus'} | ${true}               | ${false}
		${'AU'} | ${'GuardianWeeklyDomestic'}    | ${'AnnualPlus'}    | ${true}               | ${false}
	`(
		'enableDMCCLayoutPrint should return $expected for country:$country productKey:$productKey, ratePlan:$ratePlanKey',
		({ country, productKey, ratePlanKey, enableDMCCLayoutPrint, expected }) => {
			useFeatureSwitchesMock.mockReturnValue({
				enableDMCCLayoutPrint: enableDMCCLayoutPrint as boolean,
			} as ReturnType<typeof useFeatureSwitches>);
			jest.spyOn(Country, 'detect').mockReturnValue(country as CountryCode);
			expect(
				useDmccLayout(
					productKey as ActiveProductKey,
					ratePlanKey as ActiveRatePlanKey,
				).isPrintDmcc,
			).toBe(expected);
		},
	);
});
