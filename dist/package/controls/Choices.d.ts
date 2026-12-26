import { type ReactNode } from "react";
import { type Choice, type ChoiceProps } from "./Tabs.tsx";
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
export declare function RadioGroup({ choices, value, label, onChange, cards, small }: RadioGroupProps): import("react").JSX.Element;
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
export declare function Checkbox({ label, hint, checked, mixed, onChange, disabled, small }: CheckboxProps): import("react").JSX.Element;
/** Takes effect at once: the label is on the left, the switch on the right */
export declare function Switch({ label, hint, checked, onChange, disabled, small }: ToggleProps): import("react").JSX.Element;
export interface ButtonChoice extends Choice {
    /** Icon name */
    icon?: string;
    /** Show only the icon; the label becomes the tooltip */
    iconOnly?: boolean;
}
export interface ButtonGroupProps extends ChoiceProps {
    choices: readonly ButtonChoice[];
    /** The small version: 40px */
    small?: boolean;
}
export declare function ButtonGroup({ small, ...row }: ButtonGroupProps): import("react").JSX.Element;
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
export declare function ToggleGroup({ choices, value, label, onChange, small }: ToggleGroupProps): import("react").JSX.Element;
