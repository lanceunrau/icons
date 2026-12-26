import { type KeyboardEvent, type ReactNode } from "react";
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
export declare function onRowKey(e: KeyboardEvent<HTMLElement>, { choices, value, onChange }: ChoiceProps): void;
/** The one Tab stops on: the chosen one, or the first if none is */
export declare const stopAt: ({ choices, value }: ChoiceProps) => string;
export interface TabsProps extends ChoiceProps {
    /** The small version: 40px */
    small?: boolean;
    /** What the selected tab shows */
    children: ReactNode;
}
export declare function Tabs({ small, children, ...row }: TabsProps): import("react").JSX.Element;
export declare function Segments(props: ChoiceProps): import("react").JSX.Element;
