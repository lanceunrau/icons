"use client";

// ============================================================================
//  Tabs and segmented choices
// ----------------------------------------------------------------------------
//  Both are one stop for Tab; arrow keys, Home and End move the choice. Tabs
//  come with their content: the selected tab joins its box as one shape.
// ============================================================================

import { useId, type KeyboardEvent, type ReactNode } from "react";

export interface Choice {
	id: string;
	label: string;
}

export interface ChoiceProps {
	choices: readonly Choice[];
	value: string;
	/** Names the row for screen readers */
	label: string;
	onChange: (id: string) => void;
}

// ----------------------------------------------------------------------------
//  Keyboard: choose and focus the next one along
// ----------------------------------------------------------------------------

export function onRowKey(e: KeyboardEvent<HTMLElement>, { choices, value, onChange }: ChoiceProps) {
	const at = choices.findIndex((c) => c.id === value);
	const last = choices.length - 1;
	const moves: Record<string, number | undefined> = {
		ArrowLeft: at <= 0 ? last : at - 1,
		ArrowRight: at >= last ? 0 : at + 1,
		Home: 0,
		End: last,
	};
	const to = moves[e.key];
	if (to === undefined || last < 0) return;
	e.preventDefault();
	onChange(choices[to].id);
	(e.currentTarget.children[to] as HTMLElement).focus();
}

/** The one Tab stops on: the chosen one, or the first if none is */
export const stopAt = ({ choices, value }: ChoiceProps) => (choices.some((c) => c.id === value) ? value : choices[0]?.id);

// ----------------------------------------------------------------------------
//  Tabs
// ----------------------------------------------------------------------------

export interface TabsProps extends ChoiceProps {
	/** The small version: 40px */
	small?: boolean;
	/** What the selected tab shows */
	children: ReactNode;
}

export function Tabs({ small, children, ...row }: TabsProps) {
	const { choices, value, label, onChange } = row;
	const id = useId();
	return (
		<div className={small ? "tabs small-controls" : "tabs"}>
			{/* ---- The row ---- */}
			<div className="tabs__row" role="tablist" aria-label={label} onKeyDown={(e) => onRowKey(e, row)}>
				{choices.map((c) => (
					<button
						key={c.id}
						id={`${id}-${c.id}`}
						type="button"
						role="tab"
						className="tab"
						aria-selected={c.id === value}
						aria-controls={`${id}-panel`}
						tabIndex={c.id === stopAt(row) ? 0 : -1}
						onClick={() => onChange(c.id)}
					>
						{c.label}
					</button>
				))}
			</div>

			{/* ---- The content ---- */}
			<div id={`${id}-panel`} className="tabs__panel" role="tabpanel" aria-labelledby={`${id}-${value}`} tabIndex={0}>
				{children}
			</div>
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Segmented choice: two to four options that switch a view
// ----------------------------------------------------------------------------

export function Segments(props: ChoiceProps) {
	const { choices, value, label, onChange } = props;
	return (
		<div className="segments" role="radiogroup" aria-label={label} onKeyDown={(e) => onRowKey(e, props)}>
			{choices.map((c) => (
				<button
					key={c.id}
					type="button"
					role="radio"
					className="segment"
					aria-checked={c.id === value}
					tabIndex={c.id === stopAt(props) ? 0 : -1}
					onClick={() => onChange(c.id)}
				>
					{c.label}
				</button>
			))}
		</div>
	);
}
