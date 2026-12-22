import { type BrowserContext, expect, type Page, test } from '@playwright/test';
import { setupPage } from '../utils/page';

type Scenario = {
	id: string;
	productName: string;
	ratePlan: string;
	checkoutPath: string;
	checkoutLabel?: string;
	deliveryPostcode?: string;
	observer?: boolean;
	expectedCopy: string[];
	expectedCopyOrder?: string[];
	unexpectedCopy?: string[];
	expectedLink?: string;
	discounted: boolean;
	promoCode?: string;
};

const scenarioTitle = (scenario: Scenario): string =>
	[
		scenario.id.split('-')[0],
		scenario.productName,
		scenario.discounted ? 'with a discount' : 'without a discount',
	].join(' - ');

const productNames = {
	GuardianAdLite: 'Guardian Ad-Lite',
	DigitalSubscription: 'Digital Plus',
	SupporterPlus: 'All-access digital',
	GuardianWeeklyDomestic: 'Guardian Weekly - UK delivery',
};

const checkoutPath = (
	product: string,
	ratePlan: string,
	promoCode?: string,
) => {
	const query = new URLSearchParams({ product, ratePlan });
	if (promoCode) {
		query.set('promoCode', promoCode);
	}
	return `/uk/checkout?${query.toString()}`;
};

const subscriptionLink =
	'https://www.theguardian.com/info/newspaper-subscription-pre-contract-information';
const guardianWeeklyLink =
	'https://www.theguardian.com/info/guardian-weekly-subscription-pre-contract-information';
const digitalPlusLink =
	'https://www.theguardian.com/info/digital-plus-pre-contract-information';
const allAccessLink =
	'https://www.theguardian.com/info/all-access-digital-pre-contract-information';
const adLiteLink =
	'https://www.theguardian.com/info/guardian-ad-lite-pre-contract-information';

const setupScenario = async (
	page: Page,
	context: BrowserContext,
	baseURL: string | undefined,
	scenario: Scenario,
) => {
	const checkoutBaseURL = new URL(baseURL ?? 'https://support.theguardian.com');
	if (scenario.observer) {
		if (!checkoutBaseURL.hostname.startsWith('support.')) {
			throw new Error(
				`Unexpected support hostname: ${checkoutBaseURL.hostname}`,
			);
		}
		checkoutBaseURL.hostname = checkoutBaseURL.hostname.replace(
			/^support\./,
			'observer.',
		);
	}
	await setupPage(page, context, checkoutBaseURL.origin, scenario.checkoutPath);
	if (scenario.checkoutLabel) {
		await page.getByLabel(scenario.checkoutLabel, { exact: true }).click();
	}
	if (scenario.observer) {
		expect(new URL(page.url()).origin).toBe(checkoutBaseURL.origin);
	}
	if (scenario.deliveryPostcode) {
		await page.locator('#delivery-postcode').fill(scenario.deliveryPostcode);
		await expect(
			page
				.getByText('Delivery provider', { exact: true })
				.or(page.getByText('Select delivery provider', { exact: true }))
				.first(),
		).toBeVisible();
		const providers = page.locator('#delivery-provider input[type="radio"]');
		if ((await providers.count()) > 0) {
			await providers.first().check();
		}
	}
};

const recurringScenario = (
	id: string,
	product: keyof typeof productNames,
	ratePlan: string,
	billingPeriod: 'monthly' | 'quarterly' | 'annually',
	expectedLink: string,
	discounted = false,
	promoCode?: string,
	extraCopy: string[] = [],
): Scenario => ({
	id,
	productName: `${productNames[product]} - ${
		billingPeriod === 'annually' ? 'annual' : billingPeriod
	}`,
	ratePlan,
	checkoutPath: checkoutPath(product, ratePlan, promoCode),
	expectedCopy: [
		`Subscription auto-renews ${billingPeriod}.`,
		...(discounted ? ['then £'] : []),
		'Cooling-off rights:',
		'We may change the subscription price',
		'For more important information about your subscription click here.',
		...extraCopy,
	],
	expectedCopyOrder: [
		`Subscription auto-renews ${billingPeriod}.`,
		'Cooling-off rights:',
		'We may change the subscription price',
		'For more important information about your subscription click here.',
	],
	expectedLink,
	discounted,
	promoCode,
});

const guardianWeeklyGiftScenario = (
	id: string,
	ratePlan: string,
	discounted = false,
	promoCode?: string,
): Scenario => {
	const checkoutLabel =
		ratePlan === 'ThreeMonthGift'
			? '3 months- Subscribe now'
			: '12 months- Subscribe now';
	return {
		id,
		productName: `Guardian Weekly gift - UK delivery - ${
			ratePlan === 'ThreeMonthGift' ? '3 months' : '1 year'
		}`,
		ratePlan,
		checkoutPath: promoCode
			? `/uk/subscribe/weekly/gift?${new URLSearchParams({ promoCode })}`
			: '/uk/subscribe/weekly/gift',
		checkoutLabel,
		discounted,
		promoCode,
		expectedCopy: [
			'This subscription does not auto-renew.',
			'If you cancel within 14 days of sign-up',
			'contact Customer Service',
		],
	};
};

const newspaperPlans = {
	SixdayPlus: 'six-day',
	EverydayPlus: 'every-day',
	WeekendPlus: 'weekend',
	SaturdayPlus: 'Saturday',
	Sunday: 'Sunday',
};

const newspaperScenario = (
	id: string,
	product: 'SubscriptionCard' | 'HomeDelivery',
	ratePlan: keyof typeof newspaperPlans,
	discounted: boolean,
	promoCode?: string,
): Scenario => {
	const isObserver = /^C4[4-7]-/.test(id);
	return {
		id,
		productName: isObserver
			? `Observer - ${
					product === 'SubscriptionCard' ? 'subscription card' : 'home delivery'
			  }`
			: `Newspaper - ${
					id.startsWith('C4')
						? 'national delivery'
						: product === 'SubscriptionCard'
						? 'subscription card'
						: 'home delivery'
			  } - ${newspaperPlans[ratePlan]}`,
		ratePlan,
		checkoutPath: checkoutPath(product, ratePlan, promoCode),
		observer: isObserver,
		expectedCopy: isObserver
			? [
					'Your Observer digital & print subscription renews automatically every month until you cancel.',
					'We may increase the price in future.',
					'You can cancel for a full refund within 14 days',
			  ]
			: [
					'Subscription auto-renews monthly.',
					'Cooling-off rights:',
					'We may change the subscription price',
					'For more important information about your subscription click here.',
					...(discounted ? ['then £'] : []),
			  ],
		expectedCopyOrder: isObserver
			? [
					'Your Observer digital & print subscription renews automatically every month until you cancel.',
					'We may increase the price in future.',
					'You can cancel for a full refund within 14 days',
			  ]
			: [
					'Subscription auto-renews monthly.',
					'Cooling-off rights:',
					'We may change the subscription price',
					'For more important information about your subscription click here.',
			  ],
		expectedLink: isObserver
			? 'https://observer.co.uk/digital-and-print/pre-contract'
			: subscriptionLink,
		discounted,
		promoCode,
	};
};

const scenarios: Scenario[] = [
	{
		id: 'C01-one-off-contribution',
		productName: 'One-off contribution',
		ratePlan: 'OneTime',
		discounted: false,
		checkoutPath: '/uk/one-time-checkout',
		expectedCopy: [],
		unexpectedCopy: [
			'Subscription auto-renews',
			'Cooling-off rights:',
			'We may change the subscription price',
		],
	},
	{
		id: 'C02-recurring-contribution-monthly',
		productName: 'Monthly contribution',
		ratePlan: 'Monthly',
		discounted: false,
		checkoutPath: checkoutPath('Contribution', 'Monthly'),
		expectedCopy: ['This payment auto-renews monthly until you cancel.'],
		unexpectedCopy: [
			'Cooling-off rights:',
			'We may change the subscription price',
		],
	},
	{
		id: 'C03-recurring-contribution-annual',
		productName: 'Annual contribution',
		ratePlan: 'Annual',
		discounted: false,
		checkoutPath: checkoutPath('Contribution', 'Annual'),
		expectedCopy: ['This payment auto-renews every year until you cancel.'],
		unexpectedCopy: [
			'Cooling-off rights:',
			'We may change the subscription price',
		],
	},
	recurringScenario(
		'C04-ad-lite-monthly',
		'GuardianAdLite',
		'Monthly',
		'monthly',
		adLiteLink,
	),
	recurringScenario(
		'C06-digital-plus-monthly',
		'DigitalSubscription',
		'Monthly',
		'monthly',
		digitalPlusLink,
	),
	recurringScenario(
		'C07-digital-plus-monthly-discount',
		'DigitalSubscription',
		'Monthly',
		'monthly',
		digitalPlusLink,
		true,
		'DIGIPLUS_ROUNDING',
	),
	recurringScenario(
		'C08-digital-plus-annual',
		'DigitalSubscription',
		'Annual',
		'annually',
		digitalPlusLink,
	),
	recurringScenario(
		'C09-digital-plus-annual-discount',
		'DigitalSubscription',
		'Annual',
		'annually',
		digitalPlusLink,
		true,
		'DIGIPLUS_ROUNDING',
	),
	recurringScenario(
		'C10-all-access-monthly',
		'SupporterPlus',
		'Monthly',
		'monthly',
		allAccessLink,
	),
	recurringScenario(
		'C11-all-access-monthly-discount',
		'SupporterPlus',
		'Monthly',
		'monthly',
		allAccessLink,
		true,
		'E2E_TEST_SPLUS_MONTHLY',
	),
	recurringScenario(
		'C12-all-access-annual',
		'SupporterPlus',
		'Annual',
		'annually',
		allAccessLink,
	),
	recurringScenario(
		'C13-all-access-annual-discount',
		'SupporterPlus',
		'Annual',
		'annually',
		allAccessLink,
		true,
		'E2E_TEST_SPLUS_ANNUAL',
	),
	{
		id: 'C14-all-access-student-one-off',
		productName: 'All-access digital - student, 1 year',
		ratePlan: 'OneYearStudent',
		checkoutPath: checkoutPath('SupporterPlus', 'OneYearStudent'),
		expectedCopy: [
			'This subscription does not auto-renew.',
			'If you cancel within 14 days of sign-up, you will receive a full refund',
			'go to Manage My Account or see our Terms.',
		],
		unexpectedCopy: [
			'Subscription auto-renews',
			'We may change the subscription price',
		],
		discounted: false,
	},
	recurringScenario(
		'C16-guardian-weekly-monthly',
		'GuardianWeeklyDomestic',
		'MonthlyPlus',
		'monthly',
		guardianWeeklyLink,
		false,
		undefined,
		['Your first payment will be taken on'],
	),
	recurringScenario(
		'C17-guardian-weekly-quarterly',
		'GuardianWeeklyDomestic',
		'QuarterlyPlus',
		'quarterly',
		guardianWeeklyLink,
		false,
		undefined,
		['Your first payment will be taken on'],
	),
	recurringScenario(
		'C18-guardian-weekly-annual',
		'GuardianWeeklyDomestic',
		'AnnualPlus',
		'annually',
		guardianWeeklyLink,
		false,
		undefined,
		['Your first payment will be taken on'],
	),
	recurringScenario(
		'C19-guardian-weekly-monthly-discount',
		'GuardianWeeklyDomestic',
		'MonthlyPlus',
		'monthly',
		guardianWeeklyLink,
		true,
		'TESTMONTHLY',
		['Your first payment will be taken on'],
	),
	recurringScenario(
		'C20-guardian-weekly-quarterly-discount',
		'GuardianWeeklyDomestic',
		'QuarterlyPlus',
		'quarterly',
		guardianWeeklyLink,
		true,
		'50OFF3',
		['Your first payment will be taken on'],
	),
	recurringScenario(
		'C21-guardian-weekly-annual-discount',
		'GuardianWeeklyDomestic',
		'AnnualPlus',
		'annually',
		guardianWeeklyLink,
		true,
		'25ANNUAL',
		['Your first payment will be taken on'],
	),
	guardianWeeklyGiftScenario(
		'C28-guardian-weekly-three-month-gift',
		'ThreeMonthGift',
	),
	guardianWeeklyGiftScenario(
		'C29-guardian-weekly-three-month-gift-discount',
		'ThreeMonthGift',
		true,
		'DMCCA_GW_3M_GIFT',
	),
	guardianWeeklyGiftScenario(
		'C30-guardian-weekly-one-year-gift',
		'OneYearGift',
	),
	guardianWeeklyGiftScenario(
		'C31-guardian-weekly-one-year-gift-discount',
		'OneYearGift',
		true,
		'GW26GIFT1Y',
	),
	newspaperScenario(
		'C36-newspaper-subscription-card-six-day',
		'SubscriptionCard',
		'SixdayPlus',
		false,
	),
	newspaperScenario(
		'C37-newspaper-subscription-card-every-day-discount',
		'SubscriptionCard',
		'EverydayPlus',
		true,
		'DMCCA_CARD_EVERYDAY',
	),
	newspaperScenario(
		'C38-newspaper-home-delivery-weekend',
		'HomeDelivery',
		'WeekendPlus',
		false,
	),
	newspaperScenario(
		'C39-newspaper-home-delivery-saturday-discount',
		'HomeDelivery',
		'SaturdayPlus',
		true,
		'SATURDAY30-DELIVERY',
	),
	{
		...newspaperScenario(
			'C40-newspaper-national-delivery-every-day',
			'HomeDelivery',
			'EverydayPlus',
			false,
		),
		deliveryPostcode: 'BS1 5AR',
	},
	{
		...newspaperScenario(
			'C41-newspaper-national-delivery-six-day-discount',
			'HomeDelivery',
			'SixdayPlus',
			true,
			'SIXDAY50-DELIVERY',
		),
		deliveryPostcode: 'BS1 5AR',
	},
	newspaperScenario(
		'C44-observer-subscription-card',
		'SubscriptionCard',
		'Sunday',
		false,
	),
	newspaperScenario(
		'C45-observer-subscription-card-discount',
		'SubscriptionCard',
		'Sunday',
		true,
		'5MONTHLYOBSERVER',
	),
	newspaperScenario(
		'C46-observer-home-delivery',
		'HomeDelivery',
		'Sunday',
		false,
	),
	newspaperScenario(
		'C47-observer-home-delivery-discount',
		'HomeDelivery',
		'Sunday',
		true,
		'5MONTHLYOBSERVERDEL',
	),
];

const viewports = [
	{ name: 'desktop', width: 1440, height: 1000 },
	{ name: 'mobile', width: 375, height: 812 },
];

const enableDmccaLayout = async (context: BrowserContext) => {
	await context.addInitScript(() => {
		if (
			window.location.protocol === 'http:' ||
			window.location.protocol === 'https:'
		) {
			// Guardian storage.local expects a JSON envelope under each raw key.
			window.localStorage.setItem(
				'enableDMCCLayoutDigital',
				JSON.stringify({ value: 'On' }),
			);
			window.localStorage.setItem(
				'enableDMCCLayoutPrint',
				JSON.stringify({ value: 'On' }),
			);
		}
	});
};

test.describe('DMCCA', () => {
	for (const scenario of scenarios) {
		test(
			scenarioTitle(scenario),
			async ({ context, page, baseURL }, testInfo) => {
				await enableDmccaLayout(context);

				const copyByViewport: Array<{ name: string; text: string }> = [];

				for (const viewport of viewports) {
					await page.setViewportSize({
						width: viewport.width,
						height: viewport.height,
					});
					await setupScenario(page, context, baseURL, scenario);
					if (scenario.promoCode) {
						expect(new URL(page.url()).searchParams.get('promoCode')).toBe(
							scenario.promoCode,
						);
					}
					await expect(
						page.getByRole('radio', { name: 'Credit/Debit card' }),
					).toBeVisible();

					const text = await page.locator('body').innerText();
					if (scenario.discounted) {
						expect
							.soft(
								text,
								`${scenario.id} should not show a zero promotional price on ${viewport.name}`,
							)
							.not.toMatch(/£0(?:\/(?:month|quarter|year))/i);
					}
					copyByViewport.push({ name: viewport.name, text });
					const screenshotName = `${scenarioTitle(scenario)} - ${
						viewport.name
					}.png`;
					const screenshotPath = testInfo.outputPath(
						'screenshots',
						screenshotName,
					);
					await page.screenshot({ path: screenshotPath, fullPage: true });
					await testInfo.attach(screenshotName, {
						path: screenshotPath,
						contentType: 'image/png',
					});

					expect
						.soft(
							await page.evaluate(() => document.documentElement.scrollWidth),
							`${scenario.id} should not overflow horizontally on ${viewport.name}`,
						)
						.toBeLessThanOrEqual(viewport.width);

					if (scenario.expectedLink) {
						const links = scenario.observer
							? [
									{
										name: 'pre-contract information',
										locator: page.locator(`a[href="${scenario.expectedLink}"]`),
									},
							  ]
							: [
									{
										name: 'cooling-off',
										locator: page
											.getByRole('paragraph')
											.filter({ hasText: 'Cooling-off rights:' })
											.locator('a'),
									},
									{
										name: 'pre-contract information',
										locator: page
											.getByRole('paragraph')
											.filter({
												hasText:
													'For more important information about your subscription',
											})
											.locator('a'),
									},
							  ];
						for (const { name, locator } of links) {
							await expect
								.soft(
									locator,
									`${scenario.id} ${name} link on ${viewport.name}`,
								)
								.toBeVisible();
							await expect
								.soft(
									locator,
									`${scenario.id} ${name} link on ${viewport.name}`,
								)
								.toHaveAttribute('href', scenario.expectedLink);
							await expect
								.soft(
									locator,
									`${scenario.id} ${name} link on ${viewport.name}`,
								)
								.toHaveAccessibleName(/.+/);
						}
					}
				}

				expect(
					await page.evaluate(() => ({
						digital: window.localStorage.getItem('enableDMCCLayoutDigital'),
						print: window.localStorage.getItem('enableDMCCLayoutPrint'),
					})),
				).toEqual({
					digital: JSON.stringify({ value: 'On' }),
					print: JSON.stringify({ value: 'On' }),
				});

				for (const { name, text } of copyByViewport) {
					for (const expected of scenario.expectedCopy) {
						expect(
							text,
							`${scenario.id} should render "${expected}" on ${name}`,
						).toContain(expected);
					}

					for (const unexpected of scenario.unexpectedCopy ?? []) {
						expect(
							text,
							`${scenario.id} should not render "${unexpected}" on ${name}`,
						).not.toContain(unexpected);
					}

					const expectedCopyOrder =
						scenario.expectedCopyOrder ?? scenario.expectedCopy;
					if (expectedCopyOrder.length > 1) {
						const positions = expectedCopyOrder.map((copy) =>
							text.indexOf(copy),
						);
						expect(positions).toEqual(
							[...positions].sort((first, second) => first - second),
						);
					}

					expect(text).not.toMatch(/£X{1,2}|\[[^\]]+\]/);
					expect(text).not.toMatch(/\b(?:Apple Pay|Google Pay)\b/i);
					if (scenario.discounted) {
						expect(
							text,
							`${scenario.id} should show an original and discounted price on ${name}`,
						).toMatch(/Was\s+£[\d,.]+\s*,\s*now\s+£[\d,.]+/i);
					} else {
						expect
							.soft(
								text,
								`${scenario.id} should not show promotional renewal copy on ${name}`,
							)
							.not.toMatch(/first higher payment|then\s+£[\d,.]+/i);
						if (scenario.ratePlan !== 'OneYearStudent') {
							expect
								.soft(
									text,
									`${scenario.id} should not show promotional pricing on ${name}`,
								)
								.not.toMatch(/was\s+£[\d,.]+\s*,?\s*now\s+£[\d,.]+/i);
						}
					}
				}
			},
		);
	}
});

test.describe('DMCCA state', () => {
	test('All-access digital - monthly discount remains after refresh', async ({
		context,
		page,
		baseURL,
	}) => {
		const scenario = scenarios.find(
			({ id }) => id === 'C11-all-access-monthly-discount',
		);
		if (!scenario) {
			throw new Error('Missing C11 monthly discount scenario');
		}

		await enableDmccaLayout(context);
		await setupScenario(page, context, baseURL, scenario);
		await expect(page.locator('body')).toContainText(
			"We'll remind you 1 week before your first higher payment",
		);
		const originalCopy = await page.locator('body').innerText();

		await page.reload();
		await expect(page.locator('body')).toContainText(
			"We'll remind you 1 week before your first higher payment",
		);
		expect(await page.locator('body').innerText()).toBe(originalCopy);
	});

	test('All-access digital - invalid promo leaves the offer unchanged', async ({
		context,
		page,
		baseURL,
	}) => {
		await enableDmccaLayout(context);
		await setupPage(
			page,
			context,
			baseURL,
			checkoutPath('SupporterPlus', 'Monthly'),
		);
		await expect(
			page.getByRole('radio', { name: 'Credit/Debit card' }),
		).toBeVisible();
		const baselineCopy = await page.locator('body').innerText();

		await setupPage(
			page,
			context,
			baseURL,
			checkoutPath('SupporterPlus', 'Monthly', 'DMCCA_INVALID_TEST_PROMO'),
		);
		await expect(
			page.getByRole('radio', { name: 'Credit/Debit card' }),
		).toBeVisible();
		expect(await page.locator('body').innerText()).toBe(baselineCopy);
	});
});

const responsiveScenarios = [
	'C04-ad-lite-monthly',
	'C18-guardian-weekly-annual',
	'C36-newspaper-subscription-card-six-day',
];
const responsiveViewports = [
	{ width: 320, height: 812 },
	{ width: 414, height: 896 },
	{ width: 768, height: 1024 },
	{ width: 1024, height: 768 },
	{ width: 1280, height: 800 },
];

test.describe('DMCCA layout', () => {
	for (const scenarioId of responsiveScenarios) {
		const scenario = scenarios.find(({ id }) => id === scenarioId);
		if (!scenario) {
			throw new Error(`Unknown responsive scenario: ${scenarioId}`);
		}

		test(`${scenarioTitle(scenario)} - fits supported breakpoints`, async ({
			context,
			page,
			baseURL,
		}) => {
			await enableDmccaLayout(context);
			for (const viewport of responsiveViewports) {
				await page.setViewportSize(viewport);
				await setupScenario(page, context, baseURL, scenario);
				await expect(
					page.getByRole('radio', { name: 'Credit/Debit card' }),
				).toBeVisible();
				expect(
					await page.evaluate(() => document.documentElement.scrollWidth),
					`${scenario.id} should not overflow at ${viewport.width}px`,
				).toBeLessThanOrEqual(viewport.width);
			}
		});
	}
});
