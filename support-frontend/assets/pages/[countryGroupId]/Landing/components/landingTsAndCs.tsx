import { palette } from '@guardian/source/foundations';
import { Container } from 'components/layout/container';
import { container } from './landingTsAndCsStyles';

type LandingTsAndCsProps = {
	tsAndCsItem: JSX.Element;
	topBorder?: boolean;
};
export function LandingTsAndCs({
	tsAndCsItem,
	topBorder,
}: LandingTsAndCsProps): JSX.Element {
	return (
		<Container
			sideBorders
			topBorder={topBorder}
			borderColor={palette.brand[600]}
			cssOverrides={container}
		>
			{tsAndCsItem}
		</Container>
	);
}
