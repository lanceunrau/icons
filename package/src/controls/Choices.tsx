"use client";

// ============================================================================
//  Choices: radio buttons, checkboxes, switches and button groups
// ----------------------------------------------------------------------------
//  Radios, checkboxes and switches are the browser's own inputs, restyled, so
//  the keyboard, forms and screen readers work as usual. The round segmented
//  choice is in Tabs.tsx.
// ============================================================================

import { useId, type ReactNode } from "react";
import { Icon } from "../react.tsx";
import { onRowKey, stopAt, type Choice, type ChoiceProps } from "./Tabs.tsx";

/** Class names, leaving out the ones that are off */
const classes = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

// ----------------------------------------------------------------------------
//  Label, with an optional line under it
// ----------------------------------------------------------------------------

function ChoiceText({ label, hint }: { label: ReactNode; hint?: ReactNode }) {
	return (
		<span className="choice__text">
			{label}
			{hint && <span className="choice__hint">{hint}</span>}
		</span>
	);
}

// ----------------------------------------------------------------------------
//  Radio buttons: choose one, with every option in view
// ----------------------------------------------------------------------------

export interface RadioChoice extends Choice {
	/** A second line, in secondary text */
	hint?: string;
	disabled?: boolean;
}

export interface RadioGroupProps extends ChoiceProps {
	choices: readonly RadioChoice[];
	/** Each option in its own outlined box */
	cards?: boolean;
	/** The small version: 40px */
	small?: boolean;
}

export function RadioGroup({ choices, value, label, onChange, cards, small }: RadioGroupProps) {
	const name = useId();
	return (
		<div className={classes("choices", cards && "choices--cards", small && "small-controls")} role="radiogroup" aria-label={label}>
			{choices.map((c) => (
				<label key={c.id} className={classes("choice", cards && "choice--card")}>
					<input
						type="radio"
						className="choice__mark choice__mark--radio"
						name={name}
						value={c.id}
						checked={c.id === value}
						disabled={c.disabled}
						onChange={() => onChange(c.id)}
					/>
					<ChoiceText label={c.label} hint={c.hint} />
				</label>
			))}
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Checkbox and switch: one thing, on or off
// ----------------------------------------------------------------------------

export interface ToggleProps {
	label: ReactNode;
	/** A second line, in secondary text */
	hint?: ReactNode;
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
	/** The small version: 40px */
	small?: boolean;
}

export interface CheckboxProps extends ToggleProps {
	/** Shows a dash: some of the things under it are on */
	mixed?: boolean;
}

export function Checkbox({ label, hint, checked, mixed = false, onChange, disabled, small }: CheckboxProps) {
	return (
		<label className={classes("choice", small && "small-controls")}>
			<span className="choice__box">
				<input
					type="checkbox"
					className="choice__mark"
					// ---- The dash can only be set from script ----
					ref={(input) => {
						if (input) input.indeterminate = mixed;
					}}
					checked={checked}
					disabled={disabled}
					onChange={(e) => onChange(e.target.checked)}
				/>
				<Icon name={mixed ? "minus" : "check"} size={16} />
			</span>
			<ChoiceText label={label} hint={hint} />
		</label>
	);
}

/** Takes effect at once: the label is on the left, the switch on the right */
export function Switch({ label, hint, checked, onChange, disabled, small }: ToggleProps) {
	return (
		<label className={classes("choice", "choice--switch", small && "small-controls")}>
			<ChoiceText label={label} hint={hint} />
			<input type="checkbox" role="switch" className="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
		</label>
	);
}

// ----------------------------------------------------------------------------
//  Button groups: joined buttons with 8px corners
// ----------------------------------------------------------------------------

export interface ButtonChoice extends Choice {
	/** Icon name */
	icon?: string;
	/** Show only the icon; the label becomes the tooltip */
	iconOnly?: boolean;
}

/** The inside of one button, and the names an icon-only one needs */
const buttonFace = ({ icon, iconOnly, label }: ButtonChoice) => (
	<>
		{icon && <Icon name={icon} size={iconOnly ? 18 : 15} />}
		{!iconOnly && label}
	</>
);
const buttonName = ({ iconOnly, label }: ButtonChoice) => (iconOnly ? { "aria-label": label, title: label } : {});

// ---- Choose one: a single stop for Tab, arrow keys move the choice ----
export interface ButtonGroupProps extends ChoiceProps {
	choices: readonly ButtonChoice[];
	/** The small version: 40px */
	small?: boolean;
}

export function ButtonGroup({ small, ...row }: ButtonGroupProps) {
	const { choices, value, label, onChange } = row;
	return (
		<div className={classes("btn-group", small && "small-controls")} role="radiogroup" aria-label={label} onKeyDown={(e) => onRowKey(e, row)}>
			{choices.map((c) => (
				<button
					key={c.id}
					type="button"
					role="radio"
					className="btn"
					aria-checked={c.id === value}
					tabIndex={c.id === stopAt(row) ? 0 : -1}
					onClick={() => onChange(c.id)}
					{...buttonName(c)}
				>
					{buttonFace(c)}
				</button>
			))}
		</div>
	);
}

// ---- Choose any: each button turns on and off by itself ----
export interface ToggleGroupProps {
	choices: readonly ButtonChoice[];
	/** The ids that are on */
	value: readonly string[];
	/** Names the row for screen readers */
	label: string;
	onChange: (ids: string[]) => void;
	/** The small version: 40px */
	small?: boolean;
}

export function ToggleGroup({ choices, value, label, onChange, small }: ToggleGroupProps) {
	const toggle = (id: string) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
	return (
		<div className={classes("btn-group", small && "small-controls")} role="group" aria-label={label}>
			{choices.map((c) => (
				<button key={c.id} type="button" className="btn" aria-pressed={value.includes(c.id)} onClick={() => toggle(c.id)} {...buttonName(c)}>
					{buttonFace(c)}
				</button>
			))}
		</div>
	);
}
