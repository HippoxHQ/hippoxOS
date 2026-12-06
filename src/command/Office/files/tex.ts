import { invoke } from "@tauri-apps/api/core";
/**
 * Office LaTeX document commands.
 */
export const officeTexCommands = {
    /**
     * Get the LaTeX document data of a file inside a task.
     */
    async getTexData(sessionId: string, taskId: string, fileId: string): Promise<any> {
        return await invoke("cmd_office_tex_get_data", { sessionId, taskId, fileId });
    },
    /**
     * Replace the entire LaTeX document data of a file.
     */
    async saveTexData(sessionId: string, taskId: string, fileId: string, tex: any): Promise<void> {
        return await invoke("cmd_office_tex_save_data", { sessionId, taskId, fileId, tex });
    },
    /**
     * Append a section to the document hierarchy.
     */
    async appendSection(sessionId: string, taskId: string, fileId: string, level: number, title: string): Promise<void> {
        return await invoke("cmd_office_tex_append_section", { sessionId, taskId, fileId, level, title });
    },
    /**
     * Append a preamble command (e.g. \usepackage{...}).
     */
    async appendPreambleCommand(sessionId: string, taskId: string, fileId: string, name: string, args: string[]): Promise<void> {
        return await invoke("cmd_office_tex_append_preamble_command", { sessionId, taskId, fileId, name, args });
    },
    /**
     * Append a math formula to the document.
     */
    async appendMath(sessionId: string, taskId: string, fileId: string, source: string, display: boolean): Promise<void> {
        return await invoke("cmd_office_tex_append_math", { sessionId, taskId, fileId, source, display });
    },
    /**
     * Set the document class command.
     */
    async setDocumentClass(sessionId: string, taskId: string, fileId: string, className: string, options: string[]): Promise<void> {
        return await invoke("cmd_office_tex_set_document_class", { sessionId, taskId, fileId, className, options });
    },
    /**
     * Replace the body environment content.
     */
    async setBodyContent(sessionId: string, taskId: string, fileId: string, content: string): Promise<void> {
        return await invoke("cmd_office_tex_set_body_content", { sessionId, taskId, fileId, content });
    },
};