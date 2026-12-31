import { productCatalogFixture } from 'fixtures/productCatalogFixture';
import * as productCatalog from 'helpers/productCatalog';
import { logException } from 'helpers/utilities/logger';
import {
	getProductAndRatePlanFromQuery,
	parseProductAndRatePlanKey,
} from './parseProductAndRatePlanKey';

jest.mock('helpers/utilities/logger', () => ({ logException: jest.fn() }));

describe('parseProductAndRatePlan', () => {
	it('parses and returns valid product and rate plan combination', () => {
		const product = 'SupporterPlus';
		const ratePlan = 'MonthlyTaxExclusive';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual({
			productKey: 'SupporterPlus',
			ratePlanKey: 'MonthlyTaxExclusive',
		});
	});

	it('returns undefined when product and rate plan exist but are not active', () => {
		const product = 'HomeDelivery';
		const ratePlan = 'Everyday';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual(undefined);
	});

	it('returns undefined when product and rate plan do not exist', () => {
		const product = 'FakeProduct';
		const ratePlan = 'FakeRatePlan';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual(undefined);
	});

	it('returns undefined for a product and rate plan which both exist, but do not belong together', () => {
		const product = 'Contribution';
		const ratePlan = 'QuarterlyPlus';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual(undefined);
	});
});

describe('getProductAndRatePlanFromQuery', () => {
	afterEach(() => {
		jest.restoreAllMocks();
		jest.clearAllMocks();
	});

	it('returns the product and rate plan from the query', () => {
		const ratePlan = productCatalogFixture.SupporterPlus?.ratePlans.Monthly;
		if (!ratePlan) {
			throw new Error('SupporterPlus Monthly rate plan missing from fixture');
		}
		jest
			.spyOn(productCatalog, 'getRatePlanForProductAndRatePlanKey')
			.mockReturnValue(ratePlan);
		const params = new URLSearchParams(
			'product=SupporterPlus&ratePlan=Monthly&other=value',
		);

		expect(getProductAndRatePlanFromQuery(params)).toEqual({
			productAndRatePlan: {
				productKey: 'SupporterPlus',
				ratePlanKey: 'Monthly',
			},
			ratePlan,
		});
		expect(logException).not.toHaveBeenCalled();
	});

	it('uses the supplied default only when the rate plan is missing', () => {
		const ratePlan = productCatalogFixture.SupporterPlus?.ratePlans.Monthly;
		const annualRatePlan =
			productCatalogFixture.SupporterPlus?.ratePlans.Annual;
		if (!ratePlan || !annualRatePlan) {
			throw new Error('SupporterPlus rate plans missing from fixture');
		}
		jest
			.spyOn(productCatalog, 'getRatePlanForProductAndRatePlanKey')
			.mockReturnValueOnce(ratePlan)
			.mockReturnValueOnce(annualRatePlan);
		expect(
			getProductAndRatePlanFromQuery(
				new URLSearchParams('product=SupporterPlus'),
				'Monthly',
			),
		).toEqual({
			productAndRatePlan: {
				productKey: 'SupporterPlus',
				ratePlanKey: 'Monthly',
			},
			ratePlan,
		});
		expect(
			getProductAndRatePlanFromQuery(
				new URLSearchParams('product=SupporterPlus&ratePlan=Annual'),
				'Monthly',
			),
		).toEqual({
			productAndRatePlan: {
				productKey: 'SupporterPlus',
				ratePlanKey: 'Annual',
			},
			ratePlan: annualRatePlan,
		});
	});

	it.each([
		['product=SupporterPlus', 'SupporterPlus', 'null'],
		['ratePlan=Monthly', 'null', 'Monthly'],
		[
			'product=Contribution&ratePlan=QuarterlyPlus',
			'Contribution',
			'QuarterlyPlus',
		],
	])('logs and rejects invalid query %s', (query, product, ratePlan) => {
		const message = `Invalid product and rate plan supplied. Product: ${product}. Rate Plan: ${ratePlan} `;

		expect(() =>
			getProductAndRatePlanFromQuery(new URLSearchParams(query)),
		).toThrow(message);
		expect(logException).toHaveBeenCalledWith(message);
	});

	it('rejects an empty rate plan even when a default is supplied', () => {
		const params = new URLSearchParams('product=SupporterPlus&ratePlan=');
		const message =
			'Invalid product and rate plan supplied. Product: SupporterPlus. Rate Plan:  ';

		expect(() => getProductAndRatePlanFromQuery(params, 'Monthly')).toThrow(
			message,
		);
		expect(logException).toHaveBeenCalledWith(message);
	});

	it('logs and rejects a rate plan missing from the catalog', () => {
		jest
			.spyOn(productCatalog, 'getRatePlanForProductAndRatePlanKey')
			.mockReturnValue(undefined);
		const params = new URLSearchParams('product=SupporterPlus');
		const message =
			'Product or rate plan not found in catalog. Product: SupporterPlus. Rate Plan: Monthly ';

		expect(() => getProductAndRatePlanFromQuery(params, 'Monthly')).toThrow(
			message,
		);
		expect(logException).toHaveBeenCalledWith(message);
	});
});
