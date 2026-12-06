import { invoke } from "@tauri-apps/api/core";
import { OfficeTask } from "./types";
/**
 * Office task commands.
 */
export const officeTaskCommands = {
    /**
     * Create a new task inside the given session. Returns the new task id.
     */
    async createOfficeTask(sessionId: string, title: string): Promise<string> {
        return await invoke("cmd_office_create_task", { sessionId, title });
    },
    /**
     * Get the task list of a session.
     */
    async getOfficeTaskList(sessionId: string): Promise<OfficeTask[]> {
        return await invoke("cmd_office_get_task_list", { sessionId });
    },
    /**
     * Logically delete a task inside a session.
     */
    async deleteOfficeTask(sessionId: string, taskId: string): Promise<void> {
        return await invoke("cmd_office_delete_task", { sessionId, taskId });
    },
};