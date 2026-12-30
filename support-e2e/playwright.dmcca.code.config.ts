import { devices } from '@playwright/test';
import { config as baseConfig } from './playwright.config';

const config = {
	...baseConfig,
	testDir: 'tests/dmcca',
	projects: [
		{
			name: 'dmcca',
			testMatch: '**/*.test.ts',
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1280, height: 720 },
			},
		},
	],
	use: {
		...baseConfig.use,
		baseURL: 'https://support.code.dev-theguardian.com',
	},
};

export default config;
