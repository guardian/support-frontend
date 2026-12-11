import type { PaperProductOptions } from '@modules/product/productOptions';
import {
	Everyday,
	EverydayPlus,
	Saturday,
	SaturdayPlus,
	Sixday,
	SixdayPlus,
	Sunday,
	Weekend,
	WeekendPlus,
} from '@modules/product/productOptions';

const ActivePaperProductTypes: PaperProductOptions[] = [
	SixdayPlus,
	SaturdayPlus,
	EverydayPlus,
	WeekendPlus,
	Everyday,
	Sixday,
	Weekend,
	Saturday,
	Sunday,
] as const;
export type ActivePaperProductOptions =
	(typeof ActivePaperProductTypes)[number];

export { ActivePaperProductTypes };
