import { invoke } from "@tauri-apps/api/core";
import { OfficeFileEntry, OfficeFileKind } from "./types";
/**
 * Office file commands.
 */
export const officeFileCommands = {
    /**
     * Create an empty file of the given kind inside a task. Returns the new file id.
     */
    async createOfficeEmptyFile(sessionId: string, taskId: string, name: string, kind: OfficeFileKind): Promise<string> {
        return await invoke("cmd_office_create_empty_file", { sessionId, taskId, name, kind });
    },
    /**
     * Import a file from disk into a task. The file is copied into the session
     * task directory before being registered in the metadata. Returns the new file id.
     */
    async importOfficeFile(sessionId: string, taskId: string, sourcePath: string): Promise<string> {
        return await invoke("cmd_office_import_file", { sessionId, taskId, sourcePath });
    },
    /**
     * Get the file list of a task inside a session.
     */
    async getOfficeTaskFileList(sessionId: string, taskId: string): Promise<OfficeFileEntry[]> {
        return await invoke("cmd_office_get_task_file_list", { sessionId, taskId });
    },
    /**
     * Logically delete a file inside a task.
     */
    async deleteOfficeFile(sessionId: string, taskId: string, fileId: string): Promise<void> {
        return await invoke("cmd_office_delete_file", { sessionId, taskId, fileId });
    },
};