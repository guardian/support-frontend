import { SvgInfoRound } from '@guardian/source/react-components';
import { observerLinks } from 'helpers/legal';
import type { PaperLandingProductKey } from '../helpers/paperLandingProductKey';
import { productInfoWrapper } from './PaperLandingTsAndCsStyles';
import PaperPromotionExpiries from './PaperPromotionExpiries';

type PaperLandingTsAndCsProps = {
	productKey: PaperLandingProductKey;
};
export default function PaperLandingTsAndCs({
	productKey,
}: PaperLandingTsAndCsProps): JSX.Element {
	return (
		<>
			<div css={productInfoWrapper}>
				<SvgInfoRound size="medium" />
				<p>
					{productKey === 'HomeDelivery' && 'Delivery is included. '}
					You can cancel your subscription at any time. Sunday only
					subscriptions for The Observer are offered by Tortoise Media Ltd.
					Tortoise Media's{' '}
					<a href={observerLinks.TERMS}>terms and conditions</a> and{' '}
					<a href={observerLinks.PRIVACY}>privacy policy</a> will apply.
				</p>
			</div>

			<PaperPromotionExpiries />
		</>
	);
}
