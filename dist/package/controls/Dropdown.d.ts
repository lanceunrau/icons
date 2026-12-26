export interface Option {
    value: string;
    label: string;
    /** Icon name, shown before the label */
    icon?: string;
    /** Heading this option sits under; keep a group's options together */
    group?: string;
}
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
export declare function OptionList({ id, options, value, active, label, onActive, onPick }: OptionListProps): import("react").JSX.Element;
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
export declare function Dropdown({ options, value, label, placeholder, small, disabled, onChange }: DropdownProps): import("react").JSX.Element;
