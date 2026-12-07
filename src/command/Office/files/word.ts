import { invoke } from "@tauri-apps/api/core";
/**
 * Office Word document commands.
 */
export const officeWordCommands = {
    /**
     * Get the Word document data of a file inside a task.
     */
    async getWordData(sessionId: string, taskId: string, fileId: string): Promise<any> {
        return await invoke("cmd_office_word_get_data", { sessionId, taskId, fileId });
    },
    /**
     * Replace the entire Word document data of a file.
     */
    async saveWordData(sessionId: string, taskId: string, fileId: string, word: any): Promise<void> {
        return await invoke("cmd_office_word_save_data", { sessionId, taskId, fileId, word });
    },
    /**
     * Append a paragraph at the end of the Word document body.
     */
    async appendParagraph(sessionId: string, taskId: string, fileId: string, text: string): Promise<void> {
        return await invoke("cmd_office_word_append_paragraph", { sessionId, taskId, fileId, text });
    },
    /**
     * Insert a paragraph at the given block index.
     */
    async insertParagraph(sessionId: string, taskId: string, fileId: string, index: number, text: string): Promise<void> {
        return await invoke("cmd_office_word_insert_paragraph", { sessionId, taskId, fileId, index, text });
    },
    /**
     * Remove the block at the given index.
     */
    async removeBlock(sessionId: string, taskId: string, fileId: string, index: number): Promise<void> {
        return await invoke("cmd_office_word_remove_block", { sessionId, taskId, fileId, index });
    },
    /**
     * Update the text of the paragraph at the given block index.
     */
    async updateParagraphText(sessionId: string, taskId: string, fileId: string, index: number, text: string): Promise<void> {
        return await invoke("cmd_office_word_update_paragraph_text", { sessionId, taskId, fileId, index, text });
    },
    /**
     * Set the alignment of the paragraph at the given block index.
     */
    async setParagraphAlignment(sessionId: string, taskId: string, fileId: string, index: number, alignment: string): Promise<void> {
        return await invoke("cmd_office_word_set_paragraph_alignment", { sessionId, taskId, fileId, index, alignment });
    },
    /**
     * Set the run formatting of the paragraph at the given block index.
     */
    async setRunFormatting(
        sessionId: string,
        taskId: string,
        fileId: string,
        index: number,
        bold?: boolean,
        italic?: boolean,
        underline?: boolean,
        strike?: boolean,
        fontFamily?: string,
        size?: number,
        color?: string,
        highlight?: string,
        superscript?: boolean,
        subscript?: boolean,
    ): Promise<void> {
        return await invoke("cmd_office_word_set_run_formatting", {
            sessionId, taskId, fileId, index,
            bold, italic, underline, strike, fontFamily, size, color, highlight, superscript, subscript,
        });
    },
    /**
     * Set the paragraph formatting of the paragraph at the given block index.
     */
    async setParagraphFormatting(
        sessionId: string,
        taskId: string,
        fileId: string,
        index: number,
        indentLeft?: number,
        indentRight?: number,
        indentFirstLine?: number,
        spacingBefore?: number,
        spacingAfter?: number,
        lineSpacing?: number,
        lineSpacingRule?: string,
        styleId?: string,
        outlineLevel?: number,
    ): Promise<void> {
        return await invoke("cmd_office_word_set_paragraph_formatting", {
            sessionId, taskId, fileId, index,
            indentLeft, indentRight, indentFirstLine,
            spacingBefore, spacingAfter, lineSpacing, lineSpacingRule,
            styleId, outlineLevel,
        });
    },
    /**
     * Append a table at the end of the Word document body.
     */
    async appendTable(sessionId: string, taskId: string, fileId: string, rows: string[][]): Promise<void> {
        return await invoke("cmd_office_word_append_table", { sessionId, taskId, fileId, rows });
    },
};