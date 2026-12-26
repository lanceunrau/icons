"use client";

// ============================================================================
//  Dropdown: choose one from a list
// ----------------------------------------------------------------------------
//  Opening it turns the field into a search box; typing narrows the options.
//  Focus stays in the field the whole time.
// ============================================================================

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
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
//  Search: every word typed, in any order, ignoring case and accents
// ============================================================================

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

function search(options: readonly Option[], query: string): readonly Option[] {
	const typed = plain(query);
	if (!typed) return options;
	const words = typed.split(/\s+/);
	return options.filter((o) => words.every((w) => plain(o.label).includes(w)));
}

/** The option to highlight: the first that starts with what's typed, or the first */
function bestMatch(found: readonly Option[], query: string): number {
	return Math.max(0, found.findIndex((o) => plain(o.label).startsWith(plain(query))));
}

// ============================================================================
//  The list
// ============================================================================

export interface OptionListProps {
	id: string;
	options: readonly Option[];
	value: string;
	/** Index of the highlighted option */
	active: number;
	/** Names the list for screen readers */
	label: string;
	onActive?: (index: number) => void;
	onPick?: (value: string) => void;
}

export function OptionList({ id, options, value, active, label, onActive, onPick }: OptionListProps) {
	return (
		<div id={id} className="dropdown__list" role="listbox" aria-label={label}>
			{options.map((o, i) => (
				<div key={o.value} role="presentation">
					{/* ---- Group heading, above the group's first option ---- */}
					{o.group && o.group !== options[i - 1]?.group && (
						<div className="dropdown__heading" role="presentation">
							{o.group}
						</div>
					)}
					<div
						id={`${id}-${i}`}
						role="option"
						aria-selected={o.value === value}
						className={i === active ? "dropdown__option dropdown__option--active" : "dropdown__option"}
						onPointerMove={() => onActive?.(i)}
						onClick={() => onPick?.(o.value)}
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
	/** The small version: 40px */
	small?: boolean;
	disabled?: boolean;
	onChange: (value: string) => void;
}

export function Dropdown({ options, value, label, placeholder = "Choose", small, disabled, onChange }: DropdownProps) {
	const { open, setOpen, trigger, panel } = usePopover<HTMLLabelElement>();
	const input = useRef<HTMLInputElement>(null);
	const listId = useId();
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);

	const chosen = options.find((o) => o.value === value);
	const found = search(options, query);
	const icon = open ? "search" : chosen?.icon;

	// ---- Open, close and pick ----
	function show(text = "") {
		setQuery(text);
		setActive(text ? bestMatch(search(options, text), text) : Math.max(0, options.findIndex((o) => o.value === value)));
		setOpen(true);
	}

	function pick(picked: string) {
		setOpen(false);
		onChange(picked);
		// On a phone, leaving the field puts the keyboard away
		if (window.matchMedia("(pointer: coarse)").matches) input.current?.blur();
	}

	// ---- Closed with focus: its text is selected, so typing starts a new search ----
	useEffect(() => {
		if (!open && document.activeElement === input.current) input.current?.select();
	}, [open, value]);

	// ---- Keyboard: arrows move, Enter picks, Escape closes ----
	function moveTo(index: number) {
		setActive(index);
		document.getElementById(`${listId}-${index}`)?.scrollIntoView({ block: "nearest" });
	}

	function onKey(e: KeyboardEvent) {
		if (e.nativeEvent.isComposing) return;
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			if (!open) show();
			else if (found.length) moveTo((active + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
		} else if (e.key === "Enter") {
			e.preventDefault();
			if (!open) show();
			else if (found[active]) pick(found[active].value);
		} else if (e.key === "Escape" && open) {
			e.preventDefault();
			e.stopPropagation();
			setOpen(false);
		}
	}

	return (
		<>
			{/* ---- Field: shows the choice, or the search while open ---- */}
			<label ref={trigger} className={small ? "dropdown__trigger dropdown__trigger--search small-controls" : "dropdown__trigger dropdown__trigger--search"}>
				{icon && <Icon name={icon} size={16} />}
				<input
					ref={input}
					type="text"
					role="combobox"
					className="dropdown__input"
					aria-label={label}
					aria-expanded={open}
					aria-controls={open ? listId : undefined}
					aria-autocomplete="list"
					aria-activedescendant={open && found[active] ? `${listId}-${active}` : undefined}
					autoComplete="off"
					autoCorrect="off"
					spellCheck={false}
					disabled={disabled}
					value={open ? query : (chosen?.label ?? "")}
					placeholder={open ? "Search" : placeholder}
					onClick={() => {
						if (!open) show();
					}}
					onFocus={(e) => e.target.select()}
					onBlur={() => setOpen(false)}
					onKeyDown={onKey}
					onChange={(e) => show(e.target.value)}
				/>
				<Icon name="chevron-down" size={14} className="dropdown__chevron" />
			</label>

			{/* ---- List: pressing it must not take focus from the field ---- */}
			{open && (
				<div ref={panel} popover="manual" className="menu-surface" onMouseDown={(e) => e.preventDefault()}>
					{found.length > 0 ? (
						<OptionList id={listId} options={found} value={value} active={active} label={label} onActive={setActive} onPick={pick} />
					) : (
						<p className="dropdown__none">No matches</p>
					)}
					<span role="status" className="visually-hidden">
						{query && `${found.length} found`}
					</span>
				</div>
			)}
		</>
	);
}
