import { useEffect, useCallback } from "react";
import { dispatchOfficeWordEvent, OFFICE_WORD_EVENTS } from "../../../../WindowEvent/OfficeWordWindowEventManager";
/** Word shortcuts hook props. */
export interface WordShortcutsProps {
    /** Editor container ref for zoom detection. */
    containerRef: React.RefObject<HTMLDivElement | null>;
    /** Current zoom level. */
    zoom: number;
}
/** Zoom presets. */
export const ZOOM_PRESETS = [
    { value: 200 },
    { value: 150 },
    { value: 125 },
    { value: 100 },
    { value: 75 },
    { value: 50 },
    { value: -1 },
    { value: -2 },
    { value: -3 },
];
/** Get localized zoom preset label. */
export function getZoomPresetLabel(value: number, isZh: boolean): string {
    if (value > 0) return `${value}%`;
    if (value === -1) return isZh ? "页宽" : "Page width";
    if (value === -2) return isZh ? "文字宽度" : "Text width";
    if (value === -3) return isZh ? "整页" : "Whole page";
    return `${value}%`;
}
/** Minimum zoom percentage. */
const MIN_ZOOM = 25;
/** Maximum zoom percentage. */
const MAX_ZOOM = 400;
/**
 * Hook for Word editor keyboard shortcuts and zoom control.
 */
export function useWordShortcuts({
    containerRef,
    zoom,
}: WordShortcutsProps): void {
    /** Handle Ctrl + wheel zoom. */
    const handleWheel = useCallback(
        (e: WheelEvent) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            const delta = e.deltaY > 0 ? -10 : 10;
            const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom + delta));
            dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom: newZoom });
        },
        [zoom],
    );
    /** Handle keyboard shortcuts. */
    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (!(e.ctrlKey || e.metaKey)) return;
            switch (e.key) {
                case "s":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.SAVE);
                    break;
                case "z":
                    e.preventDefault();
                    if (e.shiftKey) {
                        dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.REDO);
                    } else {
                        dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.UNDO);
                    }
                    break;
                case "y":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.REDO);
                    break;
                case "b":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.BOLD);
                    break;
                case "i":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ITALIC);
                    break;
                case "u":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.UNDERLINE);
                    break;
                case "=":
                case "+":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom: Math.min(MAX_ZOOM, zoom + 10) });
                    break;
                case "-":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom: Math.max(MIN_ZOOM, zoom - 10) });
                    break;
                case "0":
                    e.preventDefault();
                    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom: 100 });
                    break;
            }
        },
        [zoom],
    );
    /** Attach event listeners. */
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        container.addEventListener("wheel", handleWheel, { passive: false });
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            container.removeEventListener("wheel", handleWheel);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [containerRef, handleWheel, handleKeyDown]);
}