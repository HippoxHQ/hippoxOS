/**
 * Word editor events.
 */
export const OFFICE_WORD_EVENTS = {
    UNDO: 'office-word:undo',
    REDO: 'office-word:redo',
    SAVE: 'office-word:save',
    BOLD: 'office-word:bold',
    ITALIC: 'office-word:italic',
    UNDERLINE: 'office-word:underline',
    STRIKETHROUGH: 'office-word:strikethrough',
    SUPERSCRIPT: 'office-word:superscript',
    SUBSCRIPT: 'office-word:subscript',
    ALIGN: 'office-word:align',
    FONT_FAMILY: 'office-word:font-family',
    FONT_SIZE: 'office-word:font-size',
    COLOR: 'office-word:color',
    HIGHLIGHT: 'office-word:highlight',
    INSERT_TABLE: 'office-word:insert-table',
    INSERT_IMAGE: 'office-word:insert-image',
    INSERT_LINK: 'office-word:insert-link',
    INSERT_PARAGRAPH: 'office-word:insert-paragraph',
    DELETE_BLOCK: 'office-word:delete-block',
    ZOOM_CHANGE: 'office-word:zoom-change',
    DIRTY_CHANGE: 'office-word:dirty-change',
    STATS_CHANGE: 'office-word:stats-change',
    STATE_CHANGE: 'office-word:state-change',
    TOGGLE_FULLSCREEN: 'office-word:toggle-fullscreen',
    TAB_CHANGE: 'office-word:tab-change',
    PAGE_SETUP: 'office-word:page-setup',
    LINE_SPACING: 'office-word:line-spacing',
    INDENT_CHANGE: 'office-word:indent-change',
    STYLE_CHANGE: 'office-word:style-change',
    CLEAR_FORMATTING: 'office-word:clear-formatting',
    PASTE: 'office-word:paste',
    CUT: 'office-word:cut',
    COPY: 'office-word:copy',
    FIND: 'office-word:find',
    REPLACE: 'office-word:replace',
    SELECT_ALL: 'office-word:select-all',
    BULLET_LIST: 'office-word:bullet-list',
    NUMBER_LIST: 'office-word:number-list',
    FORMAT_BRUSH: 'office-word:format-brush',
    CLEAR_FORMAT: 'office-word:clear-format',
    SELECT_BLOCK: 'office-word:select-block',
    SELECT_LINE: 'office-word:select-line',
} as const;
/**
 * Dispatch a Word editor event.
 */
export const dispatchOfficeWordEvent = (eventName: string, detail?: any) => {
    window.dispatchEvent(new CustomEvent(eventName, { detail }));
};
/**
 * Dispatch dirty change event.
 */
export const dispatchOfficeWordDirtyChange = (dirty: boolean) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.DIRTY_CHANGE, { dirty });
};
/**
 * Dispatch stats change event.
 */
export const dispatchOfficeWordStatsChange = (stats: { page: number; totalPages: number; wordCount: number; charCount: number }) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.STATS_CHANGE, stats);
};
/**
 * Dispatch zoom change event.
 */
export const dispatchOfficeWordZoomChange = (zoom: number) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom });
};
/**
 * Dispatch state change event for toolbar sync.
 */
export const dispatchOfficeWordStateChange = (state: { canUndo: boolean; canRedo: boolean; selectedBlock: any }) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.STATE_CHANGE, state);
};
/**
 * Payload carried by the select-block event.
 */
export interface OfficeWordSelectBlockEventPayload {
    /** Block id that was selected. */
    blockId: string;
}
/**
 * Dispatch the select-block event.
 *
 * @param blockId - The block id that was selected.
 */
export const dispatchOfficeWordSelectBlock = (blockId: string) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.SELECT_BLOCK, { blockId } as OfficeWordSelectBlockEventPayload);
};
/**
 * Register a listener for the select-block event.
 *
 * @param callback - Invoked with the event payload.
 * @returns A cleanup function to remove the listener.
 */
export const onOfficeWordSelectBlock = (callback: (event: CustomEvent<OfficeWordSelectBlockEventPayload>) => void) => {
    window.addEventListener(OFFICE_WORD_EVENTS.SELECT_BLOCK, callback as EventListener);
    return () => window.removeEventListener(OFFICE_WORD_EVENTS.SELECT_BLOCK, callback as EventListener);
};
/**
 * Payload carried by the select-line event.
 */
export interface OfficeWordSelectLineEventPayload {
    /** Block id of the line that was selected. */
    blockId: string;
}
/**
 * Dispatch the select-line event.
 *
 * @param blockId - The block id of the line that was selected.
 */
export const dispatchOfficeWordSelectLine = (blockId: string) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.SELECT_LINE, { blockId } as OfficeWordSelectLineEventPayload);
};
/**
 * Register a listener for the select-line event.
 *
 * @param callback - Invoked with the event payload.
 * @returns A cleanup function to remove the listener.
 */
export const onOfficeWordSelectLine = (callback: (event: CustomEvent<OfficeWordSelectLineEventPayload>) => void) => {
    window.addEventListener(OFFICE_WORD_EVENTS.SELECT_LINE, callback as EventListener);
    return () => window.removeEventListener(OFFICE_WORD_EVENTS.SELECT_LINE, callback as EventListener);
};