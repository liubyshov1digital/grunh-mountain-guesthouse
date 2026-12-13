export function stayNights(from: string | null, to: string | null): number;
export function stayTotal(from: string | null, to: string | null, nightlyPrice: number): number;
export function canStay(from: string, to: string, today: string, taken: Map<string, number>): boolean;
