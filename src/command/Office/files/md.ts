import { invoke } from "@tauri-apps/api/core";
/**
 * Office Markdown document commands.
 */
export const officeMdCommands = {
    /**
     * Get the Markdown document data of a file inside a task.
     */
    async getMdData(sessionId: string, taskId: string, fileId: string): Promise<any> {
        return await invoke("cmd_office_md_get_data", { sessionId, taskId, fileId });
    },
    /**
     * Replace the entire Markdown document data of a file.
     */
    async saveMdData(sessionId: string, taskId: string, fileId: string, md: any): Promise<void> {
        return await invoke("cmd_office_md_save_data", { sessionId, taskId, fileId, md });
    },
    /**
     * Append a heading at the end of the Markdown document.
     */
    async appendHeading(sessionId: string, taskId: string, fileId: string, level: number, text: string): Promise<void> {
        return await invoke("cmd_office_md_append_heading", { sessionId, taskId, fileId, level, text });
    },
    /**
     * Append a paragraph at the end of the Markdown document.
     */
    async appendParagraph(sessionId: string, taskId: string, fileId: string, text: string): Promise<void> {
        return await invoke("cmd_office_md_append_paragraph", { sessionId, taskId, fileId, text });
    },
    /**
     * Append a fenced code block at the end of the Markdown document.
     */
    async appendCodeBlock(sessionId: string, taskId: string, fileId: string, language: string | null, code: string): Promise<void> {
        return await invoke("cmd_office_md_append_code_block", { sessionId, taskId, fileId, language, code });
    },
    /**
     * Append a list at the end of the Markdown document.
     */
    async appendList(sessionId: string, taskId: string, fileId: string, ordered: boolean, items: string[]): Promise<void> {
        return await invoke("cmd_office_md_append_list", { sessionId, taskId, fileId, ordered, items });
    },
    /**
     * Append a table at the end of the Markdown document.
     */
    async appendTable(sessionId: string, taskId: string, fileId: string, header: string[], rows: string[][]): Promise<void> {
        return await invoke("cmd_office_md_append_table", { sessionId, taskId, fileId, header, rows });
    },
    /**
     * Remove the block at the given index.
     */
    async removeBlock(sessionId: string, taskId: string, fileId: string, index: number): Promise<void> {
        return await invoke("cmd_office_md_remove_block", { sessionId, taskId, fileId, index });
    },
};