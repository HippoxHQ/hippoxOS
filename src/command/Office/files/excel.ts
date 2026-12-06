import { invoke } from "@tauri-apps/api/core";
/**
 * Office Excel workbook commands.
 */
export const officeExcelCommands = {
    /**
     * Get the Excel workbook data of a file inside a task.
     */
    async getExcelData(sessionId: string, taskId: string, fileId: string): Promise<any> {
        return await invoke("cmd_office_excel_get_data", { sessionId, taskId, fileId });
    },
    /**
     * Replace the entire Excel workbook data of a file.
     */
    async saveExcelData(sessionId: string, taskId: string, fileId: string, excel: any): Promise<void> {
        return await invoke("cmd_office_excel_save_data", { sessionId, taskId, fileId, excel });
    },
    /**
     * Append a new sheet at the end of the workbook.
     */
    async appendSheet(sessionId: string, taskId: string, fileId: string, name: string): Promise<void> {
        return await invoke("cmd_office_excel_append_sheet", { sessionId, taskId, fileId, name });
    },
    /**
     * Remove the sheet at the given index (0-based).
     */
    async removeSheet(sessionId: string, taskId: string, fileId: string, index: number): Promise<void> {
        return await invoke("cmd_office_excel_remove_sheet", { sessionId, taskId, fileId, index });
    },
    /**
     * Set the value of the cell at the given row / column (1-based) on the sheet at the given index.
     */
    async setCellValue(sessionId: string, taskId: string, fileId: string, sheetIndex: number, row: number, col: number, value: any): Promise<void> {
        return await invoke("cmd_office_excel_set_cell_value", { sessionId, taskId, fileId, sheetIndex, row, col, value });
    },
    /**
     * Set the font of the cell at the given row / column (1-based) on the sheet at the given index.
     */
    async setCellFont(sessionId: string, taskId: string, fileId: string, sheetIndex: number, row: number, col: number, font: any): Promise<void> {
        return await invoke("cmd_office_excel_set_cell_font", { sessionId, taskId, fileId, sheetIndex, row, col, font });
    },
    /**
     * Merge the cell range on the sheet at the given index. Range format: "A1:B2".
     */
    async mergeCells(sessionId: string, taskId: string, fileId: string, sheetIndex: number, range: string): Promise<void> {
        return await invoke("cmd_office_excel_merge_cells", { sessionId, taskId, fileId, sheetIndex, range });
    },
    /**
     * Set the freeze pane of the sheet at the given index.
     */
    async setFreezePane(sessionId: string, taskId: string, fileId: string, sheetIndex: number, xSplit: number, ySplit: number, topLeftCell: string): Promise<void> {
        return await invoke("cmd_office_excel_set_freeze_pane", { sessionId, taskId, fileId, sheetIndex, xSplit, ySplit, topLeftCell });
    },
    /**
     * Set the auto filter of the sheet at the given index.
     */
    async setAutoFilter(sessionId: string, taskId: string, fileId: string, sheetIndex: number, range: string): Promise<void> {
        return await invoke("cmd_office_excel_set_auto_filter", { sessionId, taskId, fileId, sheetIndex, range });
    },
};