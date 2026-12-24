"use client";

// ============================================================================
//  Dropdown: choose one from a list
// ============================================================================

import { useId, useState, type KeyboardEvent } from "react";
import { Icon } from "../react.tsx";
import { usePopover } from "./usePopover.ts";

export interface Option {
	value: string;
	label: string;
	/** Icon name, shown before the label */
	icon?: string;
	/** Heading this option sits under; keep a group's options together */
	group?: string;
}

// ============================================================================
//  The list
// ============================================================================

export interface OptionListProps {
	options: readonly Option[];
	value: string;
	/** Names the list for screen readers */
	label: string;
	onPick: (value: string) => void;
}

export function OptionList({ options, value, label, onPick }: OptionListProps) {
	const id = useId();
	const [active, setActive] = useState(() => Math.max(0, options.findIndex((o) => o.value === value)));
	const optionId = (i: number) => `${id}-${i}`;

	// ---- Keyboard: arrows move, Enter picks, a letter jumps ----
	function moveTo(i: number) {
		const to = Math.max(0, Math.min(options.length - 1, i));
		setActive(to);
		document.getElementById(optionId(to))?.scrollIntoView({ block: "nearest" });
	}

	function onKey(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.key === "ArrowDown") moveTo(active + 1);
		else if (e.key === "ArrowUp") moveTo(active - 1);
		else if (e.key === "Home") moveTo(0);
		else if (e.key === "End") moveTo(options.length - 1);
		else if (e.key === "Enter" || e.key === " ") {
			if (options[active]) onPick(options[active].value);
		} else if (e.key.length === 1) {
			const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
			if (hit >= 0) moveTo(hit);
		} else return;
		e.preventDefault();
	}

	return (
		<div
			className="dropdown__list"
			role="listbox"
			tabIndex={0}
			aria-label={label}
			aria-activedescendant={options.length ? optionId(active) : undefined}
			data-autofocus
			onKeyDown={onKey}
		>
			{options.map((o, i) => (
				<div key={o.value} role="presentation">
					{/* ---- Group heading, above the group's first option ---- */}
					{o.group && o.group !== options[i - 1]?.group && (
						<div className="dropdown__heading" role="presentation">
							{o.group}
						</div>
					)}
					<div
						id={optionId(i)}
						role="option"
						aria-selected={o.value === value}
						className={i === active ? "dropdown__option dropdown__option--active" : "dropdown__option"}
						onPointerMove={() => setActive(i)}
						onClick={() => onPick(o.value)}
					>
						{o.icon && <Icon name={o.icon} size={16} />}
						{o.label}
						{o.value === value && <Icon name="check" size={14} className="dropdown__check" />}
					</div>
				</div>
			))}
		</div>
	);
}

// ============================================================================
//  The field
// ============================================================================

export interface DropdownProps {
	options: readonly Option[];
	/** The chosen option's value, or "" for none */
	value: string;
	/** Names the field for screen readers */
	label: string;
	placeholder?: string;
	disabled?: boolean;
	onChange: (value: string) => void;
}

export function Dropdown({ options, value, label, placeholder = "Choose", disabled, onChange }: DropdownProps) {
	const { open, setOpen, close, trigger, panel, onKeyDown, onBlur } = usePopover();
	const chosen = options.find((o) => o.value === value);

	return (
		<>
			{/* ---- Trigger: Enter and Space click it, arrows open it too ---- */}
			<button
				ref={trigger}
				type="button"
				className="dropdown__trigger"
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-label={`${label}: ${chosen?.label ?? placeholder}`}
				disabled={disabled}
				onClick={() => setOpen(!open)}
				onKeyDown={(e) => {
					if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
					e.preventDefault();
					setOpen(true);
				}}
			>
				{chosen?.icon && <Icon name={chosen.icon} size={16} />}
				<span className={chosen ? "dropdown__label" : "dropdown__label dropdown__label--empty"}>{chosen?.label ?? placeholder}</span>
				<Icon name="chevron-down" size={14} className="dropdown__chevron" />
			</button>

			{/* ---- List ---- */}
			{open && (
				<div ref={panel} popover="manual" className="menu-surface" onKeyDown={onKeyDown} onBlur={onBlur}>
					<OptionList
						options={options}
						value={value}
						label={label}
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
