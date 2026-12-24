export interface CalendarProps {
    value: string;
    /** First and last day that can be picked */
    min?: string;
    max?: string;
    /** Hides Clear */
    required?: boolean;
    onPick: (value: string) => void;
}
export declare function Calendar({ value, min, max, required, onPick }: CalendarProps): import("react").JSX.Element;
export interface DateFieldProps extends Omit<CalendarProps, "onPick"> {
    /** Names the field for screen readers */
    label: string;
    placeholder?: string;
    disabled?: boolean;
    onChange: (value: string) => void;
}
export declare function DateField({ value, label, placeholder, disabled, onChange, ...limits }: DateFieldProps): import("react").JSX.Element;
