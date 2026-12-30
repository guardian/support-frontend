import { render, screen } from '@testing-library/react';
import { ProductPrice } from './productPrice';

const oneYearStudentDiscount = {
	periodNoun: 'year',
	discountPriceWithCurrency: '£9',
	fullPriceWithCurrency: '£120',
};

const utsStudentDiscount = {
	periodNoun: 'month',
	discountPriceWithCurrency: '$0',
	fullPriceWithCurrency: '$20',
	promoDuration: 'two years',
};

describe('ProductPrice', () => {
	it('renders only the full price when no discount is applied', () => {
		render(
			<ProductPrice
				fullPriceWithCurrency="£120"
				discountPriceWithCurrency="£120"
				periodNoun="year"
			/>,
		);
		expect(screen.getByText('£120')).toBeInTheDocument();
		expect(screen.getByText('/year')).toBeInTheDocument();
		expect(screen.getAllByText('/year')).toHaveLength(1);
		expect(screen.queryByTestId('original-price')).not.toBeInTheDocument();
	});

	it('renders discount price and original price when discount applies', () => {
		render(<ProductPrice {...utsStudentDiscount} />);
		expect(screen.getByText('$0')).toBeInTheDocument();
		expect(screen.getByText('$20/month')).toBeInTheDocument();
		expect(
			screen.getByText(`for ${utsStudentDiscount.promoDuration}`),
		).toBeInTheDocument();
		expect(screen.queryAllByText('/month', { exact: false })).toHaveLength(2);
	});

	it('renders discount price without duration when promoDuration is missing', () => {
		render(<ProductPrice {...oneYearStudentDiscount} />);
		expect(screen.getByText('£9')).toBeInTheDocument();
		expect(screen.getByText('£120/year')).toBeInTheDocument();
		expect(screen.queryByText('for', { exact: false })).not.toBeInTheDocument();
	});

	it('applies strike-through style to the original price', () => {
		render(<ProductPrice {...oneYearStudentDiscount} />);
		const originalPrice = screen.getByTestId('original-price');
		expect(originalPrice).toHaveTextContent('£120/year');
		expect(originalPrice).toHaveStyle('text-decoration: line-through');
	});
});
