import { getBaseDomain } from 'helpers/urls/url';

/**
 * ?returnUrl=https://www.theguardian.com/crosswords/quick/17000 (or
 * returnAddress) lets another Guardian product (e.g. Puzzles) bring readers
 * back once the purchase is complete. Same parameter and rule as Identity's
 * `returnUrl`: a full URL whose host is the Guardian domain of this environment
 * or a subdomain of it.
 */
export function toSafeReturnUrl(
	raw: string | null | undefined,
): string | undefined {
	if (!raw) {
		return undefined;
	}
	try {
		const url = new URL(raw);
		const baseDomain = getBaseDomain();
		const isGuardianHost =
			url.hostname === baseDomain || url.hostname.endsWith(`.${baseDomain}`);
		// Return the parsed href, so what was checked is what the CTA links to.
		return url.protocol === 'https:' &&
			!url.username &&
			!url.password &&
			isGuardianHost
			? url.href
			: undefined;
	} catch {
		return undefined;
	}
}
