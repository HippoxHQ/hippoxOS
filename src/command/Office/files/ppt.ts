import { invoke } from "@tauri-apps/api/core";
/**
 * Office PowerPoint presentation commands.
 */
export const officePptCommands = {
    /**
     * Get the PowerPoint presentation data of a file inside a task.
     */
    async getPptData(sessionId: string, taskId: string, fileId: string): Promise<any> {
        return await invoke("cmd_office_ppt_get_data", { sessionId, taskId, fileId });
    },
    /**
     * Replace the entire PowerPoint presentation data of a file.
     */
    async savePptData(sessionId: string, taskId: string, fileId: string, ppt: any): Promise<void> {
        return await invoke("cmd_office_ppt_save_data", { sessionId, taskId, fileId, ppt });
    },
    /**
     * Append a new blank slide at the end of the presentation.
     */
    async appendSlide(sessionId: string, taskId: string, fileId: string): Promise<void> {
        return await invoke("cmd_office_ppt_append_slide", { sessionId, taskId, fileId });
    },
    /**
     * Remove the slide at the given index (0-based).
     */
    async removeSlide(sessionId: string, taskId: string, fileId: string, index: number): Promise<void> {
        return await invoke("cmd_office_ppt_remove_slide", { sessionId, taskId, fileId, index });
    },
    /**
     * Add a text box shape to the slide at the given index.
     */
    async addTextBox(sessionId: string, taskId: string, fileId: string, slideIndex: number, text: string, x: number, y: number, width: number, height: number): Promise<void> {
        return await invoke("cmd_office_ppt_add_text_box", { sessionId, taskId, fileId, slideIndex, text, x, y, width, height });
    },
    /**
     * Set the solid background color of the slide at the given index.
     */
    async setSlideBackgroundColor(sessionId: string, taskId: string, fileId: string, slideIndex: number, color: string): Promise<void> {
        return await invoke("cmd_office_ppt_set_slide_background_color", { sessionId, taskId, fileId, slideIndex, color });
    },
};