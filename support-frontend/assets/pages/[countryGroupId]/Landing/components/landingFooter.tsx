import { css } from '@emotion/react';
import { palette } from '@guardian/source/foundations';
import {
	FooterLinks,
	FooterWithContents,
} from '@guardian/source-development-kitchen/react-components';
import { Container } from 'components/layout/container';

const footerContainer = css`
	> div {
		position: relative;
		padding: 0;
	}
	> div > footer > section > div {
		max-width: 100%;
	}
`;

export function LandingFooter(): JSX.Element {
	return (
		<Container
			topBorder
			borderColor={palette.brand[600]}
			cssOverrides={footerContainer}
		>
			<FooterWithContents>
				<FooterLinks />
			</FooterWithContents>
		</Container>
	);
}
