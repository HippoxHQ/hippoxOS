import { invoke } from "@tauri-apps/api/core";
/**
 * Office session commands.
 */
export const officeSessionCommands = {
    /**
     * Get the on-disk directory path of an Office session (project).
     */
    async getOfficeSessionDir(sessionId: string): Promise<string> {
        return await invoke("cmd_get_office_session_dir", { sessionId });
    },
};