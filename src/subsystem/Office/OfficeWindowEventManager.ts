/**
 * Window events used by the office assistant.
 */
export const OFFICE_WINDOW_EVENTS = {
    REFRESH_TASK_LIST: 'office:refresh-task-list',
    LOAD_CURRENT_TASK_FILE_LIST: 'office:load-current-task-file-list',
    SELECT_FILE: 'office:select-file'
} as const;
/**
 * Payload carried by the refresh-task-list event.
 */
export interface OfficeRefreshTaskListEventPayload {
    /** Session id that owns the task list. */
    sessionId: string;
}
/**
 * Dispatch the refresh-task-list event.
 *
 * @param sessionId - The session id that owns the task list.
 */
export const dispatchOfficeRefreshTaskList = (sessionId: string) => {
    window.dispatchEvent(
        new CustomEvent(OFFICE_WINDOW_EVENTS.REFRESH_TASK_LIST, {
            detail: { sessionId } as OfficeRefreshTaskListEventPayload,
        }),
    );
};
/**
 * Register a listener for the refresh-task-list event.
 *
 * @param callback - Invoked with the event payload.
 * @returns A cleanup function to remove the listener.
 */
export const onOfficeRefreshTaskList = (callback: (event: CustomEvent<OfficeRefreshTaskListEventPayload>) => void) => {
    window.addEventListener(OFFICE_WINDOW_EVENTS.REFRESH_TASK_LIST, callback as EventListener);
    return () => window.removeEventListener(OFFICE_WINDOW_EVENTS.REFRESH_TASK_LIST, callback as EventListener);
};
/**
 * Payload carried by the load-current-task-file-list event.
 */
export interface OfficeLoadCurrentTaskFileListEventPayload {
    /** Session id that owns the task. */
    sessionId: string;
    /** Task id whose file list should be loaded. */
    taskId: string;
}
/**
 * Dispatch the load-current-task-file-list event.
 *
 * @param sessionId - The session id that owns the task.
 * @param taskId - The task id whose file list should be loaded.
 */
export const dispatchOfficeLoadCurrentTaskFileList = (sessionId: string, taskId: string) => {
    window.dispatchEvent(
        new CustomEvent(OFFICE_WINDOW_EVENTS.LOAD_CURRENT_TASK_FILE_LIST, {
            detail: { sessionId, taskId } as OfficeLoadCurrentTaskFileListEventPayload,
        }),
    );
};
/**
 * Register a listener for the load-current-task-file-list event.
 *
 * @param callback - Invoked with the event payload.
 * @returns A cleanup function to remove the listener.
 */
export const onOfficeLoadCurrentTaskFileList = (callback: (event: CustomEvent<OfficeLoadCurrentTaskFileListEventPayload>) => void) => {
    window.addEventListener(OFFICE_WINDOW_EVENTS.LOAD_CURRENT_TASK_FILE_LIST, callback as EventListener);
    return () => window.removeEventListener(OFFICE_WINDOW_EVENTS.LOAD_CURRENT_TASK_FILE_LIST, callback as EventListener);
};
/**
 * Payload carried by the select-file event.
 */
export interface OfficeSelectFileEventPayload {
    /** File id that was selected. */
    fileId: string;
}
/**
 * Dispatch the select-file event.
 *
 * @param fileId - The file id that was selected.
 */
export const dispatchOfficeSelectFile = (fileId: string) => {
    window.dispatchEvent(
        new CustomEvent(OFFICE_WINDOW_EVENTS.SELECT_FILE, {
            detail: { fileId } as OfficeSelectFileEventPayload,
        }),
    );
};
/**
 * Register a listener for the select-file event.
 *
 * @param callback - Invoked with the event payload.
 * @returns A cleanup function to remove the listener.
 */
export const onOfficeSelectFile = (callback: (event: CustomEvent<OfficeSelectFileEventPayload>) => void) => {
    window.addEventListener(OFFICE_WINDOW_EVENTS.SELECT_FILE, callback as EventListener);
    return () => window.removeEventListener(OFFICE_WINDOW_EVENTS.SELECT_FILE, callback as EventListener);
};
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