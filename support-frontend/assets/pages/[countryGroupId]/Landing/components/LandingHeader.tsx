import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import GridPicture from 'components/gridPicture/gridPicture';
import { Container } from 'components/layout/container';
import { ProductCard } from 'components/product/productCard';
import { ProductPrice } from 'components/product/productPrice';
import type { LandingPageVariant } from 'helpers/globalsAndSwitches/landingPageSettings';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import type { getLandingPrice } from '../helpers/getLandingPrice';
import {
	allOptionsContainer,
	cardContainer,
	containerCardsAndSignIn,
	heading,
	headingWrapper,
	subHeading,
} from './LandingHeaderStyles';

interface LandingHeaderProps {
	supportRegionId: SupportRegionId;
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
	priceDetails: ReturnType<typeof getLandingPrice>;
	promotion?: PromoWithCatalogInformation;
	landingPageVariant: LandingPageVariant;
	headingCopy: React.ReactNode;
	subheadingCopy: React.ReactNode;
	heroImagePrefix: string;
}

export default function LandingHeader({
	supportRegionId,
	productKey,
	ratePlanKey,
	priceDetails,
	promotion,
	landingPageVariant,
	headingCopy,
	subheadingCopy,
	heroImagePrefix,
}: LandingHeaderProps) {
	const {
		fullPriceWithCurrency,
		discountPriceWithCurrency,
		periodNoun,
		discountSummaryCopy,
	} = priceDetails;
	const discountSummary = discountSummaryCopy
		? `${discountSummaryCopy}*`
		: undefined;
	const checkoutParams = new URLSearchParams({
		product: productKey,
		ratePlan: ratePlanKey,
		backButton: 'false',
	});
	if (promotion) {
		checkoutParams.set('promoCode', promotion.promoCode);
	}
	const checkoutUrl = `/${supportRegionId}/checkout?${checkoutParams.toString()}`;

	const { benefits } = landingPageVariant.products.SupporterPlus ?? {
		benefits: [],
	};

	return (
		<Container
			sideBorders
			topBorder
			borderColor="rgba(170, 170, 180, 0.5)"
			cssOverrides={containerCardsAndSignIn}
		>
			<div css={headingWrapper}>
				<h1 css={heading}>{headingCopy}</h1>
				<p css={subHeading}>{subheadingCopy}</p>
			</div>
			<div css={cardContainer}>
				<ProductCard
					variant="landing"
					price={
						<ProductPrice
							fullPriceWithCurrency={fullPriceWithCurrency}
							discountPriceWithCurrency={discountPriceWithCurrency}
							periodNoun={periodNoun}
							discountSummary={discountSummary}
						/>
					}
					benefitsList={benefits}
					ctaUrl={checkoutUrl}
					ctaLabel={'Support'}
					offerLabel={discountSummary ? 'Limited time offer' : undefined}
				/>
				<GridPicture
					sources={[
						{
							gridId: `${heroImagePrefix}Mobile`,
							srcSizes: [2000, 1000, 500],
							sizes: '719px',
							imgType: 'jpg',
							media: '(max-width: 739px)',
						},
						{
							gridId: `${heroImagePrefix}Tablet`,
							srcSizes: [1396, 855, 428],
							sizes: '350px',
							imgType: 'jpg',
							media: '(max-width: 979px)',
						},
						{
							gridId: `${heroImagePrefix}Desktop`,
							srcSizes: [2000, 1000, 500],
							sizes: '574px',
							imgType: 'jpg',
							media: '(min-width: 980px)',
						},
					]}
					fallback={`${heroImagePrefix}Desktop`}
					fallbackSize={574}
					altText=""
				/>
			</div>
			<div css={allOptionsContainer}>
				<p>
					See all <a href={`/${supportRegionId}/contribute`}>support options</a>
				</p>
			</div>
		</Container>
	);
}
