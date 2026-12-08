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
