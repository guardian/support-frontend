import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { baseAcquisitionProduct } from './fixtures';
import {
	AcquisitionProductEventSchema,
	AcquisitionProductSchema,
} from './schemas';

describe('AcquisitionProductSchema JSON Schema', () => {
	// The acquisition-events-api REST API validates request bodies against this
	// file. Run `pnpm --filter bigquery-acquisitions-publisher test -u` to
	// regenerate it after changing the zod schema.
	it('matches the API Gateway request model in cdk', async () => {
		const jsonSchema = z.toJSONSchema(AcquisitionProductSchema, {
			target: 'draft-04',
			io: 'input',
		});

		await expect(
			`${JSON.stringify(jsonSchema, null, '\t')}\n`,
		).toMatchFileSnapshot(
			'../../../cdk/lib/acquisition-events-api-request-schema.json',
		);
	});
});

describe('AcquisitionProductEventSchema', () => {
	it('accepts Patrons acquisitions', () => {
		const result = AcquisitionProductEventSchema.safeParse({
			detail: { ...baseAcquisitionProduct, product: 'PATRON' },
		});

		expect(result.success).toBe(true);
	});
});
