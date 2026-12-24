export interface Option {
    value: string;
    label: string;
    /** Icon name, shown before the label */
    icon?: string;
    /** Heading this option sits under; keep a group's options together */
    group?: string;
}
export interface OptionListProps {
    options: readonly Option[];
    value: string;
    /** Names the list for screen readers */
    label: string;
    onPick: (value: string) => void;
}
export declare function OptionList({ options, value, label, onPick }: OptionListProps): import("react").JSX.Element;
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
export declare function Dropdown({ options, value, label, placeholder, disabled, onChange }: DropdownProps): import("react").JSX.Element;
