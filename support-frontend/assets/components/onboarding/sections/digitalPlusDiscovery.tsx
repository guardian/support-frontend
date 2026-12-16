import { css } from '@emotion/react';
import {
	from,
	neutral,
	palette,
	space,
	textSansBold17,
	textSansBold20,
} from '@guardian/source/foundations';
import { Button, Stack } from '@guardian/source/react-components';
import GridImage from 'components/gridImage/gridImage';
import GridPicture from 'components/gridPicture/gridPicture';
import { OnboardingSteps } from 'components/onboarding/onboardingSteps';
import type {
	HandleStepNavigationFunction,
	OnboardingFlowStep,
} from 'components/onboarding/onboardingTypes';
import { getBaseDomain } from 'helpers/urls/url';
import { useWindowWidth } from 'pages/aus-moment-map/hooks/useWindowWidth';
import {
	ONBOARDING_EDITIONS_APP,
	OnboardingAppBadgesDownload,
} from '../appBadgesDownload/badgesDownload';
import ContentBox from '../contentBox';
import {
	buttonOverrides,
	descriptions,
	headings,
	heroContainer,
} from './sectionsStyles';

const benefitCard = css`
	border-radius: ${space[2]}px;
	overflow: hidden;
	margin-top: ${space[5]}px;
	border: 1px solid ${neutral[86]};
`;

const benefitCardContent = css`
	padding: ${space[4]}px;

	${from.tablet} {
		padding: ${space[4]}px;
	}
`;

const guardianAppCard = css`
	background-color: #e1eaf7;
`;

const feastCard = css`
	background-color: #e1e5d5;
`;

const editionsCard = css`
	background-color: #f3e6e9;
`;

const archivesCard = css`
	background-color: #1e3e72;
	color: ${neutral[100]};
`;

const benefitCardHeading = css`
	${textSansBold17}
	margin: 0;
	margin-bottom: ${space[1]}px;

	${from.tablet} {
		${textSansBold20}
	}
`;

const benefitCardImage = css`
	aspect-ratio: 20 / 9;

	${from.tablet} {
		aspect-ratio: 25 / 9;
	}
`;

// Lets the <img> inside <picture> behave as a direct child of the hero container.
const pictureContents = css`
	display: contents;
`;

const archivesLink = css`
	color: ${palette.brand[500]};
	text-decoration: underline;
`;

interface OnboardingDigitalPlusDiscoveryProps {
	handleStepNavigation: HandleStepNavigationFunction;
	nextStep: OnboardingFlowStep;
	backStep: OnboardingFlowStep;
}

export function OnboardingDigitalPlusDiscovery({
	handleStepNavigation,
	nextStep,
	backStep,
}: OnboardingDigitalPlusDiscoveryProps) {
	const { windowWidthIsGreaterThan } = useWindowWidth();
	const archivesHeroGridId = windowWidthIsGreaterThan('tablet')
		? 'onboardingArchivesAppHero'
		: 'onboardingArchivesAppHeroMobile';

	return (
		<Stack
			space={5}
			cssOverrides={css`
				margin-top: ${space[5]}px;
			`}
		>
			<ContentBox
				cssOverrides={css`
					margin-bottom: ${space[10]}px;
				`}
			>
				<Stack space={2}>
					<h1 css={headings}>More of the Guardian with Digital plus</h1>
					<p css={descriptions}>
						Your Digital plus subscription includes access to the Guardian Feast
						app, The Long Read, Guardian Weekly, and the Guardian archives.
					</p>

					<div
						css={[
							benefitCard,
							css`
								margin-top: ${space[8]}px;
							`,
						]}
					>
						<div css={[heroContainer, benefitCardImage, guardianAppCard]}>
							<GridPicture
								sources={[
									{
										gridId: 'onboardingGuardianAppCardMobile',
										srcSizes: [1000],
										sizes: '100vw',
										imgType: 'png',
										media: '(max-width: 739px)',
									},
									{
										gridId: 'onboardingGuardianAppCard',
										srcSizes: [1000],
										sizes: '100vw',
										imgType: 'png',
										media: '(min-width: 740px)',
									},
								]}
								fallback="onboardingGuardianAppCard"
								fallbackSize={1000}
								fallbackImgType="png"
								altText="Guardian app"
								cssOverrides={pictureContents}
							/>
						</div>
						<div css={benefitCardContent}>
							<h2 css={benefitCardHeading}>
								Enjoy unlimited access to the Guardian app
							</h2>
							<p css={descriptions}>
								Keep up to date with the news and sport headlines. Watch or
								listen to our audiovisual journalism. Relax with our podcasts
								and puzzles.
							</p>
							<OnboardingAppBadgesDownload
								onboardingStep={OnboardingSteps.GuardianApp}
							/>
						</div>
					</div>

					<div css={[benefitCard]}>
						<div css={[heroContainer, benefitCardImage, feastCard]}>
							<GridPicture
								sources={[
									{
										gridId: 'onboardingFeastCardMobile',
										srcSizes: [1000],
										sizes: '100vw',
										imgType: 'png',
										media: '(max-width: 739px)',
									},
									{
										gridId: 'onboardingFeastCard',
										srcSizes: [1000],
										sizes: '100vw',
										imgType: 'png',
										media: '(min-width: 740px)',
									},
								]}
								fallback="onboardingFeastCard"
								fallbackSize={1000}
								fallbackImgType="png"
								altText="Guardian Feast app"
								cssOverrides={pictureContents}
							/>
						</div>
						<div css={benefitCardContent}>
							<h2 css={benefitCardHeading}>Discover the Guardian Feast app</h2>
							<p css={descriptions}>
								Eat the world with more than 8,000 recipes and smart, exclusive
								cooking features to make cooking a breeze.
							</p>
							<OnboardingAppBadgesDownload
								onboardingStep={OnboardingSteps.FeastApp}
							/>
						</div>
					</div>

					<div css={[benefitCard]}>
						<div css={[heroContainer, benefitCardImage, editionsCard]}>
							<GridImage
								gridId="onboardingEditionsAppHeroMobile"
								srcSizes={[1000]}
								sizes="100vw"
								imgType="png"
								altText="Guardian Editions app"
							/>
						</div>
						<div css={benefitCardContent}>
							<h2 css={benefitCardHeading}>
								Explore the Guardian Editions app
							</h2>
							<p css={descriptions}>
								Access to our full range of digital magazines and paper,
								digitally reimagined for your mobile and tablet.
							</p>
							<OnboardingAppBadgesDownload
								onboardingStep={ONBOARDING_EDITIONS_APP}
							/>
						</div>
					</div>

					<div css={[benefitCard]}>
						<div css={[heroContainer, benefitCardImage, archivesCard]}>
							<GridImage
								gridId={archivesHeroGridId}
								srcSizes={[1000]}
								sizes="100vw"
								altText="Guardian Archives"
							/>
						</div>
						<div css={benefitCardContent}>
							<h2 css={benefitCardHeading}>
								Journey through the Guardian archives
							</h2>
							<p css={descriptions}>
								Explore over 200 years of history as reported by the Guardian
								and Observer. You can find the Archives in{' '}
								<a
									href={`https://manage.${getBaseDomain()}`}
									css={archivesLink}
								>
									your account overview
								</a>
								.
							</p>
						</div>
					</div>

					<Stack
						space={0}
						cssOverrides={css`
							margin-top: ${space[8]}px;
						`}
					>
						<Button
							priority="primary"
							cssOverrides={buttonOverrides}
							onClick={() => handleStepNavigation(nextStep)}
						>
							Continue
						</Button>
						<Button
							priority="subdued"
							cssOverrides={buttonOverrides}
							onClick={() => handleStepNavigation(backStep)}
						>
							Back
						</Button>
					</Stack>
				</Stack>
			</ContentBox>
		</Stack>
	);
}
