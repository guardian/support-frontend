import express from 'express';
import request from 'supertest';
import { IdealPostcodeService } from '../services/idealPostcodeService';
import {
	buildPostcodeLookupHandler,
	buildPostPostcodeLookupHandler,
} from './postcodeLookup';

const service = new IdealPostcodeService('fake_api_key');
const app = express();
app.get('/postcode-lookup/:postcode', buildPostcodeLookupHandler(service));

const servicePost = new IdealPostcodeService('fake_api_key');
const appPost = express();
appPost.use(express.json());
appPost.post('/postcode-lookup', buildPostPostcodeLookupHandler(servicePost));

afterEach(() => {
	jest.restoreAllMocks();
});

describe('GET /postcode-lookup/:postcode', () => {
	it('returns 200 and an array for a valid postcode', async () => {
		const findSpy = jest.spyOn(service, 'find').mockResolvedValueOnce([
			{
				lineOne: 'The Guardian Media Group',
				lineTwo: 'Kings Place',
				city: 'London',
				state: 'London',
				postCode: 'N1 9GU',
				country: 'UK',
			},
		]);

		const response = await request(app).get('/postcode-lookup/N1%209GU');

		expect(response.status).toBe(200);
		expect(response.body).toEqual([
			{
				lineOne: 'The Guardian Media Group',
				lineTwo: 'Kings Place',
				city: 'London',
				state: 'London',
				postCode: 'N1 9GU',
				country: 'UK',
			},
		]);
		expect(findSpy).toHaveBeenCalledWith('N1 9GU');
	});

	it('returns 200 and an empty array when no results are found', async () => {
		const findSpy = jest.spyOn(service, 'find').mockResolvedValueOnce([]);

		const response = await request(app).get('/postcode-lookup/XXX');

		expect(response.status).toBe(200);
		expect(response.body).toEqual([]);
		expect(findSpy).toHaveBeenCalledWith('XXX');
	});

	it('returns 400 for a postcode longer than 10 characters', async () => {
		const findSpy = jest.spyOn(service, 'find');

		const response = await request(app).get('/postcode-lookup/TOOLONGPOSTCODE');

		expect(response.status).toBe(400);
		expect(findSpy).not.toHaveBeenCalled();
	});

	it('does not attempt to double decode the path parameter', async () => {
		const findSpy = jest.spyOn(service, 'find').mockResolvedValueOnce([]);

		const response = await request(app).get('/postcode-lookup/%25');

		expect(response.status).toBe(200);
		expect(findSpy).toHaveBeenCalledWith('%');
	});
});

describe('POST /postcode-lookup', () => {
	it('returns 200 and an array for a valid postcode', async () => {
		const findSpy = jest.spyOn(servicePost, 'find').mockResolvedValueOnce([
			{
				lineOne: 'The Guardian Media Group',
				lineTwo: 'Kings Place',
				city: 'London',
				state: 'London',
				postCode: 'N1 9GU',
				country: 'UK',
			},
		]);

		const response = await request(appPost)
			.post('/postcode-lookup')
			.send({ postcode: 'N1 9GU' });

		expect(response.status).toBe(200);
		expect(response.body).toEqual([
			{
				lineOne: 'The Guardian Media Group',
				lineTwo: 'Kings Place',
				city: 'London',
				state: 'London',
				postCode: 'N1 9GU',
				country: 'UK',
			},
		]);
		expect(findSpy).toHaveBeenCalledWith('N1 9GU');
	});

	it('returns 200 and an empty array when no results are found', async () => {
		const findSpy = jest.spyOn(servicePost, 'find').mockResolvedValueOnce([]);
		const response = await request(appPost)
			.post('/postcode-lookup')
			.send({ postcode: 'XXX' });
		expect(response.status).toBe(200);
		expect(response.body).toEqual([]);
		expect(findSpy).toHaveBeenCalledWith('XXX');
	});

	it('returns 400 for long postcode', async () => {
		const findSpy = jest.spyOn(servicePost, 'find');
		const response = await request(appPost)
			.post('/postcode-lookup')
			.send({ postcode: 'TOOLONGPOSTCODE' });
		expect(response.status).toBe(400);
		expect(findSpy).not.toHaveBeenCalled();
	});
});
