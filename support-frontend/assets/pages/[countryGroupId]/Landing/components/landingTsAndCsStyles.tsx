import { css } from '@emotion/react';
import { from, palette, space, textSans12 } from '@guardian/source/foundations';

export const container = css`
	${textSans12}
	color: ${palette.neutral[97]};
	background-color: ${palette.brand[400]};
	position: relative;
	align-content: end;
	> div {
		padding: ${space[4]}px 10px;
		display: flex;
		${from.tablet} {
			padding: ${space[5]}px;
		}
	}
	> div > div {
		& a {
			font-weight: bold;
			color: ${palette.neutral[97]};
			:visited {
				color: ${palette.neutral[97]};
			}
		}
		& p:not(:first-of-type) {
			max-width: 940px;
		}
	}
`;
