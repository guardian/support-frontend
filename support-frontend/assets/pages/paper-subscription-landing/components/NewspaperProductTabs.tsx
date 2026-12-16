import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import type { ReactElement } from 'react';
import { useMemo, useState } from 'react';
import CentredContainer from 'components/containers/centredContainer';
import FullWidthContainer from 'components/containers/fullWidthContainer';
import Carousel from 'components/product/Carousel';
import Tabs, { type TabProps } from 'components/tabs/tabs';
import { usePromoTerms } from 'contexts/PromoTermsContext';
import type { WindowProductCatalog } from 'helpers/globalsAndSwitches/window';
import { sendTrackingEventsOnClick } from 'helpers/productPrice/subscriptions';
import { useWindowWidth } from 'pages/aus-moment-map/hooks/useWindowWidth';
import NewspaperRatePlanCard from 'pages/paper-subscription-landing/components/NewspaperRatePlanCard';
import { getPlans } from '../helpers/getPlans';
import {
	getPaperLandingProductKeyFromHash,
	getPaperLandingTabHash,
	type PaperLandingProductKey,
	type PaperLandingTabHash,
} from '../helpers/paperLandingProductKey';
import { windowSetHashProperty } from '../helpers/windowSetHashProperty';
import NewspaperTabHero from './content/NewspaperTabHero';
import { cardsContainer } from './NewspapperProductTabsStyles';
import PaperLandingTsAndCs from './PaperLandingTsAndCs';

type TabOptions = {
	productKey: PaperLandingProductKey;
	text: string;
	content: () => ReactElement;
};

const tabs: TabOptions[] = [
	{
		productKey: 'SubscriptionCard',
		text: 'Collect in store',
		content: () => <NewspaperTabHero productKey="SubscriptionCard" />,
	},
	{
		productKey: 'HomeDelivery',
		text: 'Home delivery',
		content: () => <NewspaperTabHero productKey="HomeDelivery" />,
	},
];

function NewspaperProductTabs({
	productCatalog,
	promotions,
	promoCode,
	productKey,
}: {
	productCatalog: WindowProductCatalog;
	promotions: PromoWithCatalogInformation[];
	promoCode?: string;
	productKey?: PaperLandingProductKey;
}) {
	const [selectedTab, setSelectedTab] = useState<PaperLandingProductKey>(
		productKey ??
			getPaperLandingProductKeyFromHash(window.location.hash.slice(1)),
	);

	const { windowWidthIsGreaterThan } = useWindowWidth();
	const { setPromoTerms } = usePromoTerms();

	const productRatePlans = useMemo(
		() =>
			getPlans({
				productKey: selectedTab,
				productCatalog,
				promotions,
				promoCode,
			}),
		[selectedTab],
	);

	const handleTabChange = (tabId: PaperLandingTabHash) => {
		setSelectedTab(getPaperLandingProductKeyFromHash(tabId));
		sendTrackingEventsOnClick({
			id: `Paper_${tabId}-tab`,
			product: 'Paper',
			componentType: 'ACQUISITIONS_BUTTON',
		})();
		windowSetHashProperty(tabId);
		// clean promo terms when switching tabs, as they are specific to each tab's offers
		setPromoTerms([]);
	};

	const tabItems = tabs.map(
		({
			productKey: tabProductKey,
			text,
			content: ContentComponent,
		}): TabProps => {
			const tabHash = getPaperLandingTabHash(tabProductKey);
			return {
				id: tabHash,
				text,
				href: `#${tabHash}`,
				selected: tabProductKey === selectedTab,
				content: <ContentComponent />,
			};
		},
	);

	const renderProducts = () =>
		productRatePlans.map((product) => <NewspaperRatePlanCard {...product} />);

	return (
		<FullWidthContainer>
			<CentredContainer>
				<Tabs
					tabsLabel="Paper subscription options"
					tabElement="a"
					tabs={tabItems}
					onTabChange={handleTabChange}
					theme="paperTabs"
				/>
				<section css={cardsContainer}>
					{windowWidthIsGreaterThan('tablet') ? (
						<Carousel items={renderProducts()} />
					) : (
						renderProducts()
					)}
				</section>
				<PaperLandingTsAndCs productKey={selectedTab} />
			</CentredContainer>
		</FullWidthContainer>
	);
}

export default NewspaperProductTabs;
