import { Container } from 'components/layout/container';
import { container } from './LandingTsAndCsStyles';

type LandingTsAndCsProps = {
	tsAndCsItem: JSX.Element;
};
export function LandingTsAndCs({
	tsAndCsItem,
}: LandingTsAndCsProps): JSX.Element {
	return (
		<Container sideBorders cssOverrides={container}>
			{tsAndCsItem}
		</Container>
	);
}
