/**
 * Sidebar Window Event Manager
 */
export const SIDEBAR_WINDOW_EVENTS = {
    SIDEBAR_SELECTED: "SIDEBAR_SELECTED",
} as const;
/**
 * Payload for the SIDEBAR_SELECTED event.
 */
export interface SidebarSelectedPayload {
    subsystem: string;
}
/**
 * Dispatch the SIDEBAR_SELECTED event.
 */
export function dispatchSidebarSelected(subsystem: string): void {
    window.dispatchEvent(
        new CustomEvent<SidebarSelectedPayload>(SIDEBAR_WINDOW_EVENTS.SIDEBAR_SELECTED, {
            detail: { subsystem },
        }),
    );
}
/**
 * Listen for the SIDEBAR_SELECTED event.
 */
export function onSidebarSelected(handler: (payload: SidebarSelectedPayload) => void): () => void {
    const wrapped = (event: Event) => {
        const detail = (event as CustomEvent<SidebarSelectedPayload>).detail;
        handler(detail);
    };
    window.addEventListener(SIDEBAR_WINDOW_EVENTS.SIDEBAR_SELECTED, wrapped);
    return () => {
        window.removeEventListener(SIDEBAR_WINDOW_EVENTS.SIDEBAR_SELECTED, wrapped);
    };
}