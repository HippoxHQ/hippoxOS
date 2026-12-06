import { invoke } from "@tauri-apps/api/core";
/**
 * Office PDF document commands.
 */
export const officePdfCommands = {
    /**
     * Get the PDF document data of a file inside a task.
     */
    async getPdfData(sessionId: string, taskId: string, fileId: string): Promise<any> {
        return await invoke("cmd_office_pdf_get_data", { sessionId, taskId, fileId });
    },
    /**
     * Replace the entire PDF document data of a file.
     */
    async savePdfData(sessionId: string, taskId: string, fileId: string, pdf: any): Promise<void> {
        return await invoke("cmd_office_pdf_save_data", { sessionId, taskId, fileId, pdf });
    },
    /**
     * Append a new blank page at the end of the PDF document.
     */
    async appendPage(sessionId: string, taskId: string, fileId: string, width: number, height: number): Promise<void> {
        return await invoke("cmd_office_pdf_append_page", { sessionId, taskId, fileId, width, height });
    },
    /**
     * Remove the page at the given index (0-based).
     */
    async removePage(sessionId: string, taskId: string, fileId: string, index: number): Promise<void> {
        return await invoke("cmd_office_pdf_remove_page", { sessionId, taskId, fileId, index });
    },
    /**
     * Set the rotation of the page at the given index.
     */
    async setPageRotation(sessionId: string, taskId: string, fileId: string, index: number, rotation: number): Promise<void> {
        return await invoke("cmd_office_pdf_set_page_rotation", { sessionId, taskId, fileId, index, rotation });
    },
    /**
     * Append a text annotation to the page at the given index.
     */
    async addTextAnnotation(sessionId: string, taskId: string, fileId: string, pageIndex: number, contents: string, author: string, rect: [number, number, number, number]): Promise<void> {
        return await invoke("cmd_office_pdf_add_text_annotation", { sessionId, taskId, fileId, pageIndex, contents, author, rect });
    },
    /**
     * Remove the annotation at the given index from the page at the given index.
     */
    async removeAnnotation(sessionId: string, taskId: string, fileId: string, pageIndex: number, annotationIndex: number): Promise<void> {
        return await invoke("cmd_office_pdf_remove_annotation", { sessionId, taskId, fileId, pageIndex, annotationIndex });
    },
};