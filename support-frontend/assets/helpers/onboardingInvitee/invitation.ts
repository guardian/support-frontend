import { z } from 'zod';
import { apiUrl } from 'helpers/abTests/apiRoutes';
import type { Participations } from 'helpers/abTests/models';
import { requestOptions } from 'helpers/async/fetch';
import type { CsrfState } from 'helpers/types/csrf';

export interface OnboardingInviteeInvitation {
	invitationCode: string;
	email: string;
	inviterFirstName?: string;
}

type InvitationStatus = 'valid' | 'expired' | 'invalid' | 'accepted';

export interface VerifyInvitationResult {
	status: InvitationStatus;
	invitation?: OnboardingInviteeInvitation;
}

export type InvitationMode = 'accept' | 'reject';

export function isInvitationUnavailable(
	invitationCode: string | undefined,
	verification: VerifyInvitationResult | undefined,
	mode: InvitationMode,
): boolean {
	if (!invitationCode) {
		return true;
	}
	if (!verification) {
		return false;
	}
	if (verification.status === 'invalid' || verification.status === 'expired') {
		return true;
	}
	return mode === 'reject' && verification.status === 'accepted';
}

const invitationResponseSchema = z.object({
	subscriptionName: z.string(),
	invitationCode: z.string(),
	primaryIdentityId: z.string(),
	primaryUserFirstName: z.string().nullish(),
	secondaryUserEmail: z.string(),
	secondaryIdentityId: z.string(),
	invitedDate: z.string(),
	expiryDate: z.number(),
});

const goneReasonSchema = z.object({
	reason: z.enum(['expired', 'alreadyAccepted']),
});

// Verifies an invitation. Users in the `invitationApiLookup` variant call the
// Express endpoint; everyone else calls the Play server. Both proxy the
// multiple-account API and attach the API key server side. A 404 means the code
// doesn't exist, a 400 means it has been cancelled, and a 410 includes a reason:
// "expired" or "alreadyAccepted".
export async function verifyInvitation(
	invitationCode: string,
	abParticipations?: Participations,
): Promise<VerifyInvitationResult> {
	try {
		const response = await fetch(
			apiUrl({
				apiRouteKey: 'invitation',
				param: invitationCode,
				abParticipations,
			}),
		);

		const body: unknown = await response.json().catch(() => undefined);

		if (response.status === 410) {
			const gone = goneReasonSchema.safeParse(body);
			if (!gone.success) {
				return { status: 'invalid' };
			}
			return {
				status: gone.data.reason === 'alreadyAccepted' ? 'accepted' : 'expired',
			};
		}

		if (!response.ok) {
			return { status: 'invalid' };
		}

		const parsedInvitation = invitationResponseSchema.safeParse(body);

		if (!parsedInvitation.success) {
			return { status: 'invalid' };
		}

		const invitation = parsedInvitation.data;
		const inviterFirstName = invitation.primaryUserFirstName?.trim();

		return {
			status: 'valid',
			invitation: {
				invitationCode: invitation.invitationCode,
				email: invitation.secondaryUserEmail,
				...(inviterFirstName ? { inviterFirstName } : {}),
			},
		};
	} catch {
		return { status: 'invalid' };
	}
}

export type AcceptInvitationResult =
	| 'pending'
	| 'accepted'
	| 'wrongUser'
	| 'failed';

// Accepts an invitation via the Play server, which authenticates the user from
// Okta cookies and forwards x-api-key + x-identity-id upstream. A 400 means the
// signed-in user does not match the invited email.
export async function acceptInvitation(
	invitationCode: string,
	csrf: CsrfState,
): Promise<AcceptInvitationResult> {
	try {
		const response = await fetch(
			`/invitation/${encodeURIComponent(invitationCode)}/accept`,
			requestOptions({}, 'same-origin', 'POST', csrf),
		);

		if (response.ok) {
			return 'accepted';
		}

		if (response.status === 400) {
			return 'wrongUser';
		}

		return 'failed';
	} catch {
		return 'failed';
	}
}

// Declines an invitation via the Play server. Play looks up the invitation and
// attaches the secondary user's identity id upstream; no login required. CSRF
// is still enforced.
export async function declineInvitation(
	invitationCode: string,
	csrf: CsrfState,
): Promise<boolean> {
	try {
		const response = await fetch(
			`/invitation/${encodeURIComponent(invitationCode)}`,
			{
				method: 'DELETE',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/json',
					'Csrf-Token': csrf.token ?? '',
				},
			},
		);
		return response.ok;
	} catch {
		return false;
	}
}
