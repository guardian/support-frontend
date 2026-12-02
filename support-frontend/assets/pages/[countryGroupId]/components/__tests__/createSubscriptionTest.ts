import type {
	RegularPaymentRequest,
	StatusResponse,
} from 'helpers/forms/paymentIntegrations/readerRevenueApis';
import {
	createSubscription,
	pollUntilCompleteOrTimeout,
} from '../createSubscription';

describe('createSubscription', () => {
	it('sends the CMP snapshot and existing consent field to the conversion endpoint', async () => {
		const request = {
			similarProductsConsent: false,
			cmpConsentSnapshot: {
				capturedAt: '2026-10-12T10:00:00.000Z',
				consentManagerVersion: '1.0.0',
				framework: 'usnat',
				usnat: { doNotSell: true, signalStatus: 'ready' },
			},
		} as unknown as RegularPaymentRequest;
		const originalFetch = global.fetch;
		const fetchMock = jest.fn().mockResolvedValue({
			ok: true,
			json: () =>
				Promise.resolve({ status: 'success', trackingUri: '/support/status' }),
		});
		global.fetch = fetchMock as unknown as typeof fetch;

		try {
			await createSubscription(request);

			expect(fetchMock).toHaveBeenCalledWith(
				'/subscribe/create',
				expect.objectContaining({
					body: JSON.stringify(request),
				}),
			);
		} finally {
			global.fetch = originalFetch;
		}
	});
	it('polls the checkout origin when the server returns an absolute tracking URI', async () => {
		const trackingUri =
			'https://support.theguardian.com/support-workers/status?jobId=checkout-job';
		const statusPath = '/support-workers/status?jobId=checkout-job';
		const originalFetch = global.fetch;
		const fetchMock = jest
			.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>()
			.mockResolvedValueOnce(Response.json({ status: 'pending', trackingUri }))
			.mockResolvedValueOnce(
				Response.json({ status: 'success', transactionId: 'A-S001' }),
			);
		global.fetch = fetchMock;
		try {
			const result = await createSubscription({} as RegularPaymentRequest);
			expect(fetchMock.mock.calls[1]?.[0]).toBe(statusPath);
			expect(result).toMatchObject({
				status: 'success',
				transactionId: 'A-S001',
			});
		} finally {
			global.fetch = originalFetch;
		}
	});
});

describe('pollUntilCompleteOrTimeout', () => {
	it('returns immediately if the payment is successful', async () => {
		const status: StatusResponse = {
			status: 'success',
			trackingUri: 'https://support/status',
		};
		const getPaymentStatus = jest.fn(() => Promise.resolve(status));

		const result = await pollUntilCompleteOrTimeout(getPaymentStatus);

		expect(result).toEqual(status);
		expect(getPaymentStatus).toHaveBeenCalledTimes(1);
	});

	it('returns immediately if the payment has failed', async () => {
		const status: StatusResponse = {
			status: 'failure',
			trackingUri: 'https://support/status',
			failureReason: 'insufficient_funds',
		};
		const getPaymentStatus = jest.fn(() => Promise.resolve(status));

		const result = await pollUntilCompleteOrTimeout(getPaymentStatus);

		expect(result).toEqual(status);
		expect(getPaymentStatus).toHaveBeenCalledTimes(1);
	});

	it('tries to success when payment is still pending', async () => {
		const initialStatus: StatusResponse = {
			status: 'pending',
			trackingUri: 'https://support/status',
		};
		const finalStatus: StatusResponse = {
			status: 'success',
			trackingUri: 'https://support/status',
		};
		const getPaymentStatus = jest
			.fn()
			.mockImplementationOnce(() => Promise.resolve(initialStatus))
			.mockImplementationOnce(() => Promise.resolve(finalStatus));

		const result = await pollUntilCompleteOrTimeout(getPaymentStatus, 1, 1);

		expect(result).toEqual(finalStatus);
		expect(getPaymentStatus).toHaveBeenCalledTimes(2);
	});

	it('tries to pending when retry limit reached', async () => {
		const pendingStatus: StatusResponse = {
			status: 'pending',
			trackingUri: 'https://support/status',
		};
		const finalStatus: StatusResponse = {
			status: 'pending',
			trackingUri: '',
		};
		const getPaymentStatus = jest
			.fn()
			.mockImplementationOnce(() => Promise.resolve(pendingStatus))
			.mockImplementationOnce(() => Promise.resolve(pendingStatus))
			.mockImplementationOnce(() => Promise.resolve(finalStatus));

		const result = await pollUntilCompleteOrTimeout(getPaymentStatus, 2, 1);

		expect(result).toEqual(finalStatus);
		expect(getPaymentStatus).toHaveBeenCalledTimes(3);
	});

	it('retries rejected promises until the retry limit is reached', async () => {
		const getPaymentStatus = jest
			.fn()
			.mockImplementation(() => Promise.reject('error'));

		const fn = () => pollUntilCompleteOrTimeout(getPaymentStatus, 1, 1);

		await expect(fn()).rejects.toMatch('error');
		expect(getPaymentStatus).toHaveBeenCalledTimes(2);
	});

	it('retries rejected promises until it succeeds', async () => {
		const finalStatus: StatusResponse = {
			status: 'success',
			trackingUri: 'https://support/status',
		};
		const getPaymentStatus = jest
			.fn()
			.mockImplementationOnce(() => Promise.reject('error'))
			.mockImplementationOnce(() => Promise.resolve(finalStatus));

		const result = await pollUntilCompleteOrTimeout(getPaymentStatus, 1, 1);

		expect(result).toEqual(finalStatus);
		expect(getPaymentStatus).toHaveBeenCalledTimes(2);
	});
});
