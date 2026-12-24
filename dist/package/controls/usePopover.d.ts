import { type FocusEvent, type KeyboardEvent } from "react";
export declare function usePopover(): {
    open: boolean;
    setOpen: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    close: () => void;
    trigger: import("react").RefObject<HTMLButtonElement | null>;
    panel: import("react").RefObject<HTMLDivElement | null>;
    onKeyDown: (e: KeyboardEvent) => void;
    onBlur: (e: FocusEvent<HTMLElement>) => void;
};
