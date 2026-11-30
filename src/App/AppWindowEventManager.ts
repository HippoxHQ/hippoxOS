/**
 * App Window Event Manager
 */
export const APP_WINDOW_EVENTS = {
    OPEN_SUBSYSTEM: 'app:open-subsystem',
    // Session related events
    SESSION_CREATED: "APP_WINDOW_EVENT_SESSION_CREATED",
    SESSION_SELECTED: "APP_WINDOW_EVENT_SESSION_SELECTED",
    SESSION_SWITCH: "APP_WINDOW_EVENT_SESSION_SWITCH",
    // Search related events
    SEARCH_NEW_SESSION: "APP_WINDOW_EVENT_SEARCH_NEW_SESSION",
    SEARCH_OPEN_SKILL: "APP_WINDOW_EVENT_SEARCH_OPEN_SKILL",
    SEARCH_OPEN_LOG: "APP_WINDOW_EVENT_SEARCH_OPEN_LOG",
    SEARCH_SWITCH_SESSION: "APP_WINDOW_EVENT_SEARCH_SWITCH_SESSION",
    SEARCH_RESULT: "APP_SEARCH_RESULT",
    // Subsystem session switch events
    CHART_SWITCH_SESSION: "APP_WINDOW_EVENT_CHART_SWITCH_SESSION",
    MAP_SWITCH_SESSION: "APP_WINDOW_EVENT_MAP_SWITCH_SESSION",
    CODEEDITOR_SWITCH_SESSION: "APP_WINDOW_EVENT_CODEEDITOR_SWITCH_SESSION",
    VIDEO_SWITCH_SESSION: "APP_WINDOW_EVENT_VIDEO_SWITCH_SESSION",
    AUDIO_SWITCH_SESSION: "APP_WINDOW_EVENT_AUDIO_SWITCH_SESSION",
    SANDBOX3D_SWITCH_SESSION: "APP_WINDOW_EVENT_SANDBOX3D_SWITCH_SESSION",
    BLOCKCHAIN_SWITCH_SESSION: "APP_WINDOW_EVENT_BLOCKCHAIN_SWITCH_SESSION",
    // New subsystem session switch events
    IMAGE_EDITOR_SWITCH_SESSION: "APP_WINDOW_EVENT_IMAGE_EDITOR_SWITCH_SESSION",
    PIXEL_EDITOR_SWITCH_SESSION: "APP_WINDOW_EVENT_PIXEL_EDITOR_SWITCH_SESSION",
    DATABASE_CLIENT_SWITCH_SESSION: "APP_WINDOW_EVENT_DATABASE_CLIENT_SWITCH_SESSION",
    DOCKER_CLIENT_SWITCH_SESSION: "APP_WINDOW_EVENT_DOCKER_CLIENT_SWITCH_SESSION",
    API_CLIENT_SWITCH_SESSION: "APP_WINDOW_EVENT_API_CLIENT_SWITCH_SESSION",
    // Subsystem session created events
    CHART_SESSION_CREATED: "APP_WINDOW_EVENT_CHART_SESSION_CREATED",
    MAP_SESSION_CREATED: "APP_WINDOW_EVENT_MAP_SESSION_CREATED",
    CODEEDITOR_SESSION_CREATED: "APP_WINDOW_EVENT_CODEEDITOR_SESSION_CREATED",
    VIDEO_SESSION_CREATED: "APP_WINDOW_EVENT_VIDEO_SESSION_CREATED",
    SANDBOX3D_SESSION_CREATED: "APP_WINDOW_EVENT_SANDBOX3D_SESSION_CREATED",
    BLOCKCHAIN_SESSION_CREATED: "APP_WINDOW_EVENT_BLOCKCHAIN_SESSION_CREATED",
    // subsystem session created events
    IMAGE_EDITOR_SESSION_CREATED: "APP_WINDOW_EVENT_IMAGE_EDITOR_SESSION_CREATED",
    PIXEL_EDITOR_SESSION_CREATED: "APP_WINDOW_EVENT_PIXEL_EDITOR_SESSION_CREATED",
    DATABASE_CLIENT_SESSION_CREATED: "APP_WINDOW_EVENT_DATABASE_CLIENT_SESSION_CREATED",
    DOCKER_CLIENT_SESSION_CREATED: "APP_WINDOW_EVENT_DOCKER_CLIENT_SESSION_CREATED",
    API_CLIENT_SESSION_CREATED: "APP_WINDOW_EVENT_API_CLIENT_SESSION_CREATED",
    // Theme and language events
    THEME_CHANGED: "APP_WINDOW_EVENT_THEME_CHANGED",
    LANGUAGE_CHANGED: "APP_WINDOW_EVENT_LANGUAGE_CHANGED",
    // File and workspace events
    FILE_DROPPED: "APP_WINDOW_EVENT_FILE_DROPPED",
    WORKSPACE_LOADED: "APP_WINDOW_EVENT_WORKSPACE_LOADED",
    SCENE_LOADED: "APP_WINDOW_EVENT_SCENE_LOADED",
    VIDEO_LOADED: "APP_WINDOW_EVENT_VIDEO_LOADED",
    // AICV import event
    NLE_IMPORT_AICV: "APP_WINDOW_EVENT_NLE_IMPORT_AICV",
    // UI events
    TOGGLE_FUNCTION_PANEL_MAXIMIZE: "APP_WINDOW_EVENT_TOGGLE_FUNCTION_PANEL_MAXIMIZE",
    OPEN_SKILLS_MARKET: "APP_WINDOW_EVENT_OPEN_SKILLS_MARKET",
    OPEN_HISTORY: "APP_WINDOW_EVENT_OPEN_HISTORY",
    OPEN_FAVORITES: "APP_WINDOW_EVENT_OPEN_FAVORITES",
    OPEN_SCHEDULED_TASKS: "APP_WINDOW_EVENT_OPEN_SCHEDULED_TASKS",
    OPEN_SETTINGS: "APP_WINDOW_EVENT_OPEN_SETTINGS",
    // Directory events
    OPEN_LOGS_DIR: "APP_WINDOW_EVENT_OPEN_LOGS_DIR",
    OPEN_HISTORY_DIR: "APP_WINDOW_EVENT_OPEN_HISTORY_DIR",
    OPEN_SKILLS_MARKET_DIR: "APP_WINDOW_EVENT_OPEN_SKILLS_MARKET_DIR",
    OPEN_SCHEDULED_TASKS_DIR: "APP_WINDOW_EVENT_OPEN_SCHEDULED_TASKS_DIR",
    OPEN_SETTINGS_DIR: "APP_WINDOW_EVENT_OPEN_SETTINGS_DIR",
} as const;
// Event Payload Types
export interface SessionSwitchPayload {
    sessionId: string;
    title?: string;
    highlightMessageId?: string;
    subsystem?: string;
}
export interface SessionSelectedPayload {
    sessionId: string;
    title?: string;
    subsystem?: string;
}
export interface SearchOpenSkillPayload {
    path: string;
    title: string;
}
export interface SearchOpenLogPayload {
    path: string;
    highlight?: string | null;
}
export interface ThemeChangedPayload {
    theme: "dark" | "light";
}
export interface LanguageChangedPayload {
    language: "zh" | "en";
}
export interface FileDroppedPayload {
    filePaths: string[];
}
export interface WorkspaceLoadedPayload {
    path: string;
    type: "directory" | "file";
}
export interface SceneLoadedPayload {
    path: string;
    name: string;
}
export interface VideoLoadedPayload {
    path: string;
    title: string;
}
export interface NleImportAicvPayload {
    filePath: string;
}
export interface OpenSettingsPayload {
    subView?: string;
}
/**
 * Dispatch a window event with payload
 */
export function dispatchWindowEvent<T = any>(
    eventName: string,
    payload?: T
): void {
    const event = new CustomEvent(eventName, {
        detail: payload,
    });
    window.dispatchEvent(event);
}
/**
 * Add event listener with type safety
 */
export function addWindowEventListener<T = any>(
    eventName: string,
    handler: (payload: T) => void
): () => void {
    const wrappedHandler = (event: CustomEvent<T>) => {
        handler(event.detail);
    };
    window.addEventListener(
        eventName,
        wrappedHandler as EventListener
    );
    // Return cleanup function
    return () => {
        window.removeEventListener(
            eventName,
            wrappedHandler as EventListener
        );
    };
}
/**
 * Add event listener for a specific event name with custom event handling
 */
export function addWindowEventListenerRaw(
    eventName: string,
    handler: EventListener
): () => void {
    window.addEventListener(eventName, handler);
    return () => {
        window.removeEventListener(eventName, handler);
    };
}
// Subsystem Mapping
export const SUBSYSTEM_EVENT_MAP: Record<
    string,
    { event: string; panel: string }
> = {
    general: { event: APP_WINDOW_EVENTS.SESSION_SELECTED, panel: "generalChat" },
    chart: { event: APP_WINDOW_EVENTS.CHART_SWITCH_SESSION, panel: "chartChat" },
    map: { event: APP_WINDOW_EVENTS.MAP_SWITCH_SESSION, panel: "mapChat" },
    codeeditor: { event: APP_WINDOW_EVENTS.CODEEDITOR_SWITCH_SESSION, panel: "codeEditorChat" },
    video: { event: APP_WINDOW_EVENTS.VIDEO_SWITCH_SESSION, panel: "videoEditor" },
    audio: { event: APP_WINDOW_EVENTS.AUDIO_SWITCH_SESSION, panel: "audioEditor" },
    audioEditor: { event: APP_WINDOW_EVENTS.AUDIO_SWITCH_SESSION, panel: "audioEditor" },
    sandbox3d: { event: APP_WINDOW_EVENTS.SANDBOX3D_SWITCH_SESSION, panel: "sandbox3d" },
    blockchain: { event: APP_WINDOW_EVENTS.BLOCKCHAIN_SWITCH_SESSION, panel: "blockchain" },
    imageEditor: { event: APP_WINDOW_EVENTS.IMAGE_EDITOR_SWITCH_SESSION, panel: "imageEditor" },
    pixelEditor: { event: APP_WINDOW_EVENTS.PIXEL_EDITOR_SWITCH_SESSION, panel: "pixelEditor" },
    databaseClient: { event: APP_WINDOW_EVENTS.DATABASE_CLIENT_SWITCH_SESSION, panel: "databaseClient" },
    dockerClient: { event: APP_WINDOW_EVENTS.DOCKER_CLIENT_SWITCH_SESSION, panel: "dockerClient" },
    apiClient: { event: APP_WINDOW_EVENTS.API_CLIENT_SWITCH_SESSION, panel: "apiClient" },
    finance: { event: APP_WINDOW_EVENTS.CHART_SWITCH_SESSION, panel: "chartChat" },
    videoediting: { event: APP_WINDOW_EVENTS.VIDEO_SWITCH_SESSION, panel: "videoEditor" },
    audioediting: { event: APP_WINDOW_EVENTS.AUDIO_SWITCH_SESSION, panel: "audioEditor" },
    imageeditor: { event: APP_WINDOW_EVENTS.IMAGE_EDITOR_SWITCH_SESSION, panel: "imageEditor" },
    pixeleditor: { event: APP_WINDOW_EVENTS.PIXEL_EDITOR_SWITCH_SESSION, panel: "pixelEditor" },
    databaseclient: { event: APP_WINDOW_EVENTS.DATABASE_CLIENT_SWITCH_SESSION, panel: "databaseClient" },
    dockerclient: { event: APP_WINDOW_EVENTS.DOCKER_CLIENT_SWITCH_SESSION, panel: "dockerClient" },
    apiclient: { event: APP_WINDOW_EVENTS.API_CLIENT_SWITCH_SESSION, panel: "apiClient" },
    infinitecanvas: { event: APP_WINDOW_EVENTS.SESSION_SELECTED, panel: "infiniteCanvas" },
    office: { event: APP_WINDOW_EVENTS.SESSION_SELECTED, panel: "office" },
};
/**
 * Get the subsystem event and panel for a given subsystem
 */
export function getSubsystemEventInfo(subsystem: string): { event: string; panel: string } | null {
    return SUBSYSTEM_EVENT_MAP[subsystem] || null;
}
/**
 * Payload for the OPEN_SUBSYSTEM event.
 */
export interface OpenSubsystemPayload {
    subsystem: string;
    sessionId?: string | null;
    filePath?: string | null;
}
/**
 * Dispatch the OPEN_SUBSYSTEM event.
 */
export function dispatchOpenSubsystem(
    subsystem: string,
    sessionId?: string | null,
    filePath?: string | null,
): void {
    window.dispatchEvent(
        new CustomEvent<OpenSubsystemPayload>(APP_WINDOW_EVENTS.OPEN_SUBSYSTEM, {
            detail: { subsystem, sessionId: sessionId ?? null, filePath: filePath ?? null },
        }),
    );
}
/**
 * Listen for the OPEN_SUBSYSTEM event.
 */
export function onOpenSubsystem(handler: (payload: OpenSubsystemPayload) => void): () => void {
    const wrapped = (event: Event) => {
        const detail = (event as CustomEvent<OpenSubsystemPayload>).detail;
        handler(detail);
    };
    window.addEventListener(APP_WINDOW_EVENTS.OPEN_SUBSYSTEM, wrapped);
    return () => {
        window.removeEventListener(APP_WINDOW_EVENTS.OPEN_SUBSYSTEM, wrapped);
    };
}
/**
 * Dispatch the NLE_IMPORT_AICV event.
 */
export function dispatchNleImportAicv(filePath: string): void {
    window.dispatchEvent(
        new CustomEvent<NleImportAicvPayload>(APP_WINDOW_EVENTS.NLE_IMPORT_AICV, {
            detail: { filePath },
        }),
    );
}
/**
 * Listen for the NLE_IMPORT_AICV event.
 */
export function onNleImportAicv(handler: (payload: NleImportAicvPayload) => void): () => void {
    const wrapped = (event: Event) => {
        const detail = (event as CustomEvent<NleImportAicvPayload>).detail;
        handler(detail);
    };
    window.addEventListener(APP_WINDOW_EVENTS.NLE_IMPORT_AICV, wrapped);
    return () => {
        window.removeEventListener(APP_WINDOW_EVENTS.NLE_IMPORT_AICV, wrapped);
    };
}
/**
 * Payload for the SEARCH_RESULT event.
 */
export interface SearchResultPayload {
    subsystem: string;
    sessionId: string;
}
/**
 * Dispatch the SEARCH_RESULT event.
 */
export function dispatchSearchResult(subsystem: string, sessionId: string): void {
    window.dispatchEvent(
        new CustomEvent<SearchResultPayload>(APP_WINDOW_EVENTS.SEARCH_RESULT, {
            detail: { subsystem, sessionId },
        }),
    );
}
/**
 * Listen for the SEARCH_RESULT event.
 */
export function onSearchResult(handler: (payload: SearchResultPayload) => void): () => void {
    const wrapped = (event: Event) => {
        const detail = (event as CustomEvent<SearchResultPayload>).detail;
        handler(detail);
    };
    window.addEventListener(APP_WINDOW_EVENTS.SEARCH_RESULT, wrapped);
    return () => {
        window.removeEventListener(APP_WINDOW_EVENTS.SEARCH_RESULT, wrapped);
    };
}