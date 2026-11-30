import { invoke } from '@tauri-apps/api/core';
import { TaskInfo } from '../../core/types';
import { ChatMessage } from '../../types/types';
/**
 * Session commands for the Story Canvas subsystem.
 */
export const infiniteCanvasSessionCommands = {
    /**
     * Create a new Story Canvas dialog session.
     */
    async createInfiniteCanvasSession(
        sessionId: string,
        title: string,
        description: string,
        initialChat: ChatMessage[],
        initialTerminal: any[],
        workflowMode?: string,
    ): Promise<string> {
        return await invoke('cmd_create_infinitecanvas_dialog_session', {
            sessionId,
            title,
            description,
            initialChatContent: JSON.stringify(initialChat, null, 2),
            initialTerminalContent: JSON.stringify(initialTerminal, null, 2),
            workflowMode,
        });
    },
    /**
     * List all Story Canvas dialog sessions.
     */
    async listInfiniteCanvasSessions(): Promise<any[]> {
        return await invoke('cmd_list_infinitecanvas_dialog_sessions');
    },
    /**
     * Load the config of a Story Canvas session.
     */
    async loadInfiniteCanvasSessionConfig(sessionId: string): Promise<any | null> {
        return await invoke('cmd_load_infinitecanvas_session_config', { sessionId });
    },
    /**
     * Update the config of a Story Canvas session.
     */
    async updateInfiniteCanvasSessionConfig(sessionId: string, updates: Record<string, any>): Promise<void> {
        return await invoke('cmd_update_infinitecanvas_session_config', {
            sessionId,
            updates: JSON.stringify(updates),
        });
    },
    /**
     * Delete a Story Canvas session.
     */
    async deleteInfiniteCanvasSession(sessionId: string): Promise<void> {
        return await invoke('cmd_delete_infinitecanvas_dialog_session', { sessionId });
    },
    /**
     * Save chat content for a Story Canvas session.
     */
    async saveChatContent(sessionId: string, messages: ChatMessage[]): Promise<void> {
        return await invoke('cmd_save_infinitecanvas_chat_content', {
            sessionId,
            content: JSON.stringify(messages, null, 2),
        });
    },
    /**
     * Save terminal content for a Story Canvas session.
     */
    async saveTerminalContent(sessionId: string, entries: any[]): Promise<void> {
        return await invoke('cmd_save_infinitecanvas_terminal_content', {
            sessionId,
            content: JSON.stringify(entries, null, 2),
        });
    },
    /**
     * Load chat content for a Story Canvas session.
     */
    async loadChatContent(sessionId: string): Promise<ChatMessage[] | null> {
        const content = await invoke<string | null>('cmd_load_infinitecanvas_chat_content', { sessionId });
        if (content) {
            return JSON.parse(content);
        }
        return null;
    },
    /**
     * Load terminal content for a Story Canvas session.
     */
    async loadTerminalContent(sessionId: string): Promise<any[] | null> {
        const content = await invoke<string | null>('cmd_load_infinitecanvas_terminal_content', { sessionId });
        if (content) {
            return JSON.parse(content);
        }
        return null;
    },
    /**
     * Update pinned state for Story Canvas sessions.
     */
    async updatePinnedInfiniteCanvasSessions(sessionId: string, pinned: boolean): Promise<string[]> {
        return await invoke('cmd_update_pinned_infinitecanvas_sessions', { sessionId, pinned });
    },
    /**
     * Get pinned Story Canvas sessions.
     */
    async getPinnedInfiniteCanvasSessions(): Promise<string[]> {
        return await invoke('cmd_get_pinned_infinitecanvas_sessions');
    },
    /**
     * Save task content for a Story Canvas session.
     */
    async saveTaskContent(sessionId: string, tasks: TaskInfo[]): Promise<void> {
        return await invoke('cmd_save_infinitecanvas_task_content', {
            sessionId,
            content: JSON.stringify(tasks, null, 2),
        });
    },
    /**
     * Load task content for a Story Canvas session.
     */
    async loadTaskContent(sessionId: string): Promise<TaskInfo[] | null> {
        const content = await invoke<string | null>('cmd_load_infinitecanvas_task_content', { sessionId });
        if (content) {
            return JSON.parse(content);
        }
        return null;
    },
    /**
     * Get the on-disk directory of a Story Canvas session.
     */
    async getInfiniteCanvasSessionDir(sessionId: string): Promise<string> {
        return await invoke('cmd_get_infinitecanvas_session_dir', { sessionId });
    },
};