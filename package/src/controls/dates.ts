// ============================================================================
//  Dates as "YYYY-MM-DD" text
// ----------------------------------------------------------------------------
//  The maths runs in UTC, so a day never shifts with the time zone.
// ============================================================================

const DAY = 86_400_000;

const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);

/** Today where the user is */
export function localToday(): string {
	const d = new Date();
	return toIso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
}

export function addDays(iso: string, days: number): string {
	return toIso(new Date(parse(iso).getTime() + days * DAY));
}

/** Same day of another month, or that month's last day (31 Jan + 1 -> 28 Feb) */
export function addMonths(iso: string, months: number): string {
	const d = parse(iso);
	const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months + 1, 0));
	last.setUTCDate(Math.min(d.getUTCDate(), last.getUTCDate()));
	return toIso(last);
}

/** The weeks that cover a date's month, Monday first */
export function monthWeeks(iso: string): string[][] {
	const first = `${iso.slice(0, 7)}-01`;
	const start = addDays(first, -((parse(first).getUTCDay() + 6) % 7));
	const next = addMonths(first, 1);
	const weeks: string[][] = [];
	for (let monday = start; monday < next; monday = addDays(monday, 7)) {
		weeks.push(Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
	}
	return weeks;
}

export function formatDate(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string {
	return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(parse(iso));
}
