/** Today where the user is */
export declare function localToday(): string;
export declare function addDays(iso: string, days: number): string;
/** Same day of another month, or that month's last day (31 Jan + 1 -> 28 Feb) */
export declare function addMonths(iso: string, months: number): string;
/** The weeks that cover a date's month, Monday first */
export declare function monthWeeks(iso: string): string[][];
export declare function formatDate(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string;
