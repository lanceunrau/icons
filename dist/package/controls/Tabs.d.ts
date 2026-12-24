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
export declare function Tabs(props: ChoiceProps): import("react").JSX.Element;
export declare function Segments(props: ChoiceProps): import("react").JSX.Element;
