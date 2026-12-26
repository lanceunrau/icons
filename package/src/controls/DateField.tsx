"use client";

// ============================================================================
//  Date field: a dropdown whose list is a month calendar
// ----------------------------------------------------------------------------
//  Values are "YYYY-MM-DD", or "" for no date.
// ============================================================================

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Icon } from "../react.tsx";
import { IconButton } from "./Button.tsx";
import { addDays, addMonths, formatDate, localToday, monthWeeks } from "./dates.ts";
import { usePopover } from "./usePopover.ts";

// ----------------------------------------------------------------------------
//  The user's locale and today: only known in the browser, so prerendered
//  pages start with "24 Dec 2026" style dates and no day marked as today
// ----------------------------------------------------------------------------

const never = () => () => {};
const useLocale = () => useSyncExternalStore(never, () => navigator.language, () => "en-GB");
const useToday = () => useSyncExternalStore(never, localToday, () => "");

// ============================================================================
//  The calendar
// ============================================================================

export interface CalendarProps {
	value: string;
	/** First and last day that can be picked */
	min?: string;
	max?: string;
	/** Hides Clear */
	required?: boolean;
	onPick: (value: string) => void;
}

export function Calendar({ value, min = "", max = "", required, onPick }: CalendarProps) {
	const locale = useLocale();
	const today = useToday();
	const grid = useRef<HTMLDivElement>(null);
	const refocus = useRef(false);

	// ---- The day the keyboard is on; it decides the month shown ----
	const [cursor, setCursor] = useState("");
	const at = cursor || value || today || "2000-01-01";

	const allowed = (day: string) => (!min || day >= min) && (!max || day <= max);

	function pick(day: string) {
		if (day && !allowed(day)) return;
		setCursor("");
		onPick(day);
	}

	// ---- Keyboard: arrows move a day or a week, Page Up/Down a month ----
	useEffect(() => {
		if (!refocus.current) return;
		refocus.current = false;
		grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
	}, [cursor]);

	function onKey(e: KeyboardEvent) {
		const moves: Record<string, () => string> = {
			ArrowLeft: () => addDays(at, -1),
			ArrowRight: () => addDays(at, 1),
			ArrowUp: () => addDays(at, -7),
			ArrowDown: () => addDays(at, 7),
			PageUp: () => addMonths(at, -1),
			PageDown: () => addMonths(at, 1),
		};
		const to = moves[e.key]?.();
		if (!to) return;
		e.preventDefault();
		refocus.current = true;
		setCursor(to);
	}

	const weeks = monthWeeks(at);

	return (
		<div className="calendar">
			{/* ---- Month and arrows ---- */}
			<div className="calendar__head">
				<IconButton icon="chevron-left" label="Previous month" className="calendar__arrow" onClick={() => setCursor(addMonths(at, -1))} />
				<span className="calendar__title" aria-live="polite">
					{formatDate(at, locale, { month: "long", year: "numeric" })}
				</span>
				<IconButton icon="chevron-right" label="Next month" className="calendar__arrow" onClick={() => setCursor(addMonths(at, 1))} />
			</div>

			{/* ---- Days ---- */}
			<div ref={grid} role="grid" aria-label="Days" onKeyDown={onKey}>
				<div role="row" className="calendar__week">
					{weeks[0].map((day) => (
						<span key={day} role="columnheader" aria-label={formatDate(day, locale, { weekday: "long" })} className="calendar__weekday">
							{formatDate(day, locale, { weekday: "narrow" })}
						</span>
					))}
				</div>
				{weeks.map((week) => (
					<div key={week[0]} role="row" className="calendar__week">
						{week.map((day) => (
							<div key={day} role="gridcell" aria-selected={day === value}>
								<button
									type="button"
									className={[
										"calendar__day",
										day.slice(0, 7) !== at.slice(0, 7) && "calendar__day--outside",
										day === value && "calendar__day--chosen",
									]
										.filter(Boolean)
										.join(" ")}
									aria-label={formatDate(day, locale, { dateStyle: "full" })}
									aria-current={day === today ? "date" : undefined}
									aria-disabled={!allowed(day)}
									tabIndex={day === at ? 0 : -1}
									data-autofocus={day === at ? true : undefined}
									onClick={() => pick(day)}
								>
									{Number(day.slice(8))}
								</button>
							</div>
						))}
					</div>
				))}
			</div>

			{/* ---- Today and Clear ---- */}
			<div className="calendar__foot">
				<button type="button" className="calendar__link" disabled={!today || !allowed(today)} onClick={() => pick(today)}>
					Today
				</button>
				{!required && (
					<button type="button" className="calendar__link" onClick={() => pick("")}>
						Clear
					</button>
				)}
			</div>
		</div>
	);
}

// ============================================================================
//  The field
// ============================================================================

export interface DateFieldProps extends Omit<CalendarProps, "onPick"> {
	/** Names the field for screen readers */
	label: string;
	placeholder?: string;
	/** The small version: 40px */
	small?: boolean;
	disabled?: boolean;
	onChange: (value: string) => void;
}

export function DateField({ value, label, placeholder = "No date", small, disabled, onChange, ...limits }: DateFieldProps) {
	const { open, setOpen, close, trigger, panel, onKeyDown, onBlur } = usePopover();
	const locale = useLocale();
	const text = value ? formatDate(value, locale, { day: "numeric", month: "short", year: "numeric" }) : placeholder;

	return (
		<>
			{/* ---- Trigger ---- */}
			<button
				ref={trigger}
				type="button"
				className={small ? "dropdown__trigger small-controls" : "dropdown__trigger"}
				aria-haspopup="dialog"
				aria-expanded={open}
				aria-label={`${label}: ${text}`}
				disabled={disabled}
				onClick={() => setOpen(!open)}
				onKeyDown={(e) => {
					if (e.key !== "ArrowDown") return;
					e.preventDefault();
					setOpen(true);
				}}
			>
				<Icon name="calendar-days" size={16} />
				<span className={value ? "dropdown__label date-field__value" : "dropdown__label dropdown__label--empty"}>{text}</span>
				<Icon name="chevron-down" size={14} className="dropdown__chevron" />
			</button>

			{/* ---- Calendar ---- */}
			{open && (
				<div
					ref={panel}
					popover="manual"
					role="dialog"
					aria-label={label}
					className="menu-surface menu-surface--calendar"
					onKeyDown={onKeyDown}
					onBlur={onBlur}
				>
					<Calendar
						{...limits}
						value={value}
						onPick={(v) => {
							onChange(v);
							close();
						}}
					/>
				</div>
			)}
		</>
	);
}
