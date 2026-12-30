import { palette } from '@guardian/source/foundations';
import {
	LinkButton,
	themeButtonReaderRevenueBrand,
} from '@guardian/source/react-components';
import { BenefitsCheckList } from 'components/checkoutBenefits/benefitsCheckList';
import type { ProductBenefit } from 'helpers/globalsAndSwitches/landingPageSettings';
import { getProductLabel } from 'helpers/productCatalog';
import {
	benefitsListCSS,
	btnStyleOverrides,
	container,
	heading,
	headWrapper,
	pill,
	priceCss,
	studentBtnStyleOverrides,
	studentDiscountSummaryCss,
	studentHeadWrapper,
} from './productCardStyles';

export function ProductCard({
	price,
	benefitsList,
	ctaUrl,
	ctaLabel,
	offerLabel,
	discountSummary,
	variant,
}: {
	price: JSX.Element;
	benefitsList: ProductBenefit[];
	ctaUrl: string;
	ctaLabel: string;
	offerLabel?: string;
	discountSummary?: string;
	variant: 'landing' | 'student';
}) {
	const supporterPlusLabel = getProductLabel('SupporterPlus');
	return (
		<section css={container}>
			{offerLabel && <div css={pill}>{offerLabel}</div>}
			<div css={variant === 'student' ? studentHeadWrapper : headWrapper}>
				<h2 css={heading}>{supporterPlusLabel}</h2>
				<p css={priceCss}>{price}</p>
			</div>
			<LinkButton
				data-testid="cta-button"
				href={ctaUrl}
				cssOverrides={
					variant === 'student' ? studentBtnStyleOverrides : btnStyleOverrides
				}
				aria-label={supporterPlusLabel}
				theme={themeButtonReaderRevenueBrand}
			>
				{ctaLabel}
			</LinkButton>
			{discountSummary && (
				<p css={studentDiscountSummaryCss}>{discountSummary}</p>
			)}

			<BenefitsCheckList
				benefitsCheckListData={benefitsList.map((benefit) => {
					return {
						text: benefit.copy,
						isChecked: true,
						toolTip: benefit.tooltip,
						pill: benefit.label?.copy,
						hideBullet: false,
					};
				})}
				style={'compact'}
				iconColor={palette.brand[500]}
				cssOverrides={benefitsListCSS}
			/>
		</section>
	);
}
