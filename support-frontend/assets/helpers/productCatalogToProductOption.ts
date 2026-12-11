import type { PaperProductOptions } from '@modules/product/productOptions';
import {
	EverydayPlus,
	SaturdayPlus,
	SixdayPlus,
	Sunday,
	WeekendPlus,
} from '@modules/product/productOptions';

const ActivePaperProductTypes: PaperProductOptions[] = [
	SixdayPlus,
	SaturdayPlus,
	EverydayPlus,
	WeekendPlus,
	Sunday,
] as const;
export type ActivePaperProductOptions =
	(typeof ActivePaperProductTypes)[number];

export { ActivePaperProductTypes };
