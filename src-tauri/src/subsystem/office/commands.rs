use crate::subsystem::{
    create_office_empty_file, create_office_task, delete_office_file, delete_office_task, get_office_task_file_list, get_office_task_list,
    import_office_file, OfficeFileKind,
};
use log::{debug, error};
/// Get the on-disk directory path of an Office session (project).
#[tauri::command]
pub fn cmd_get_office_session_dir(session_id: String) -> Result<String, String> {
    debug!("cmd_get_office_session_dir - START: session_id={}", session_id);
    if session_id.is_empty() {
        return Err("session_id cannot be empty".to_string());
    }
    let dir = crate::subsystem::get_office_dialog_history_dir().join(&session_id);
    if !dir.exists() {
        error!("cmd_get_office_session_dir - Session directory not found: {:?}", dir);
        return Err(format!("Session directory not found: {}", dir.display()));
    }
    debug!("cmd_get_office_session_dir - DONE: {:?}", dir);
    Ok(dir.to_string_lossy().to_string())
}
/// Create a new task inside the given session. Returns the new task id.
#[tauri::command]
pub fn cmd_office_create_task(session_id: String, title: String) -> Result<String, String> {
    debug!("cmd_office_create_task - START: session_id={}, title={}", session_id, title);
    let result = create_office_task(&session_id, &title);
    debug!("cmd_office_create_task - DONE: {:?}", result);
    result
}
/// Create an empty file of the given kind inside a task. Returns the new file id.
#[tauri::command]
pub fn cmd_office_create_empty_file(session_id: String, task_id: String, name: String, kind: OfficeFileKind) -> Result<String, String> {
    debug!("cmd_office_create_empty_file - START: session_id={}, task_id={}, name={:?}, kind={:?}", session_id, task_id, name, kind);
    let result = create_office_empty_file(&session_id, &task_id, &name, kind);
    debug!("cmd_office_create_empty_file - DONE: {:?}", result);
    result
}
/// Import a file from disk into a task.
#[tauri::command]
pub fn cmd_office_import_file(session_id: String, task_id: String, source_path: String) -> Result<String, String> {
    debug!("cmd_office_import_file - START: session_id={}, task_id={}, source_path={}", session_id, task_id, source_path);
    let result = import_office_file(&session_id, &task_id, &source_path);
    debug!("cmd_office_import_file - DONE: {:?}", result);
    result
}
/// Get the task list of a session.
#[tauri::command]
pub fn cmd_office_get_task_list(session_id: String) -> Result<Vec<crate::subsystem::OfficeTask>, String> {
    debug!("cmd_office_get_task_list - START: session_id={}", session_id);
    let result = get_office_task_list(&session_id);
    debug!("cmd_office_get_task_list - DONE: {:?}", result.as_ref().map(|v| v.len()));
    result
}
/// Get the file list of a task inside a session.
#[tauri::command]
pub fn cmd_office_get_task_file_list(session_id: String, task_id: String) -> Result<Vec<crate::subsystem::OfficeFileEntry>, String> {
    debug!("cmd_office_get_task_file_list - START: session_id={}, task_id={}", session_id, task_id);
    let result = get_office_task_file_list(&session_id, &task_id);
    debug!("cmd_office_get_task_file_list - DONE: {:?}", result.as_ref().map(|v| v.len()));
    result
}
/// Logically delete a task inside a session.
#[tauri::command]
pub fn cmd_office_delete_task(session_id: String, task_id: String) -> Result<(), String> {
    debug!("cmd_office_delete_task - START: session_id={}, task_id={}", session_id, task_id);
    let result = delete_office_task(&session_id, &task_id);
    debug!("cmd_office_delete_task - DONE: {:?}", result);
    result
}
/// Logically delete a file inside a task.
#[tauri::command]
pub fn cmd_office_delete_file(session_id: String, task_id: String, file_id: String) -> Result<(), String> {
    debug!("cmd_office_delete_file - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = delete_office_file(&session_id, &task_id, &file_id);
    debug!("cmd_office_delete_file - DONE: {:?}", result);
    result
}
// ========================= WORD =========================
/// Get the Word document data of a file inside a task.
#[tauri::command]
pub fn cmd_office_word_get_data(session_id: String, task_id: String, file_id: String) -> Result<f_word::FWord, String> {
    debug!("cmd_office_word_get_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::word::get_word_data(&session_id, &task_id, &file_id);
    debug!("cmd_office_word_get_data - DONE: {:?}", result.is_ok());
    result
}
/// Replace the entire Word document data of a file.
#[tauri::command]
pub fn cmd_office_word_save_data(session_id: String, task_id: String, file_id: String, word: f_word::FWord) -> Result<(), String> {
    debug!("cmd_office_word_save_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::word::save_word_data(&session_id, &task_id, &file_id, word);
    debug!("cmd_office_word_save_data - DONE: {:?}", result);
    result
}
/// Append a paragraph at the end of the Word document body.
#[tauri::command]
pub fn cmd_office_word_append_paragraph(session_id: String, task_id: String, file_id: String, text: String) -> Result<(), String> {
    debug!("cmd_office_word_append_paragraph - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::word::append_paragraph(&session_id, &task_id, &file_id, &text);
    debug!("cmd_office_word_append_paragraph - DONE: {:?}", result);
    result
}
/// Insert a paragraph at the given block index.
#[tauri::command]
pub fn cmd_office_word_insert_paragraph(session_id: String, task_id: String, file_id: String, index: usize, text: String) -> Result<(), String> {
    debug!("cmd_office_word_insert_paragraph - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::word::insert_paragraph(&session_id, &task_id, &file_id, index, &text);
    debug!("cmd_office_word_insert_paragraph - DONE: {:?}", result);
    result
}
/// Remove the block at the given index.
#[tauri::command]
pub fn cmd_office_word_remove_block(session_id: String, task_id: String, file_id: String, index: usize) -> Result<(), String> {
    debug!("cmd_office_word_remove_block - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::word::remove_block(&session_id, &task_id, &file_id, index);
    debug!("cmd_office_word_remove_block - DONE: {:?}", result);
    result
}
/// Update the text of the paragraph at the given block index.
#[tauri::command]
pub fn cmd_office_word_update_paragraph_text(session_id: String, task_id: String, file_id: String, index: usize, text: String) -> Result<(), String> {
    debug!("cmd_office_word_update_paragraph_text - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::word::update_paragraph_text(&session_id, &task_id, &file_id, index, &text);
    debug!("cmd_office_word_update_paragraph_text - DONE: {:?}", result);
    result
}
/// Set the alignment of the paragraph at the given block index.
#[tauri::command]
pub fn cmd_office_word_set_paragraph_alignment(
    session_id: String,
    task_id: String,
    file_id: String,
    index: usize,
    alignment: f_word::FParagraphAlignment,
) -> Result<(), String> {
    debug!(
        "cmd_office_word_set_paragraph_alignment - START: session_id={}, task_id={}, file_id={}, index={:?}",
        session_id, task_id, file_id, alignment
    );
    let result = crate::subsystem::word::set_paragraph_alignment(&session_id, &task_id, &file_id, index, alignment);
    debug!("cmd_office_word_set_paragraph_alignment - DONE: {:?}", result);
    result
}
/// Set the run formatting of the paragraph at the given block index.
#[tauri::command]
pub fn cmd_office_word_set_run_formatting(
    session_id: String,
    task_id: String,
    file_id: String,
    index: usize,
    bold: Option<bool>,
    italic: Option<bool>,
    underline: Option<bool>,
    strike: Option<bool>,
    font_family: Option<String>,
    size: Option<u32>,
    color: Option<String>,
    highlight: Option<String>,
    superscript: Option<bool>,
    subscript: Option<bool>,
) -> Result<(), String> {
    debug!("cmd_office_word_set_run_formatting - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::word::set_run_formatting(
        &session_id,
        &task_id,
        &file_id,
        index,
        bold,
        italic,
        underline,
        strike,
        font_family,
        size,
        color,
        highlight,
        superscript,
        subscript,
    );
    debug!("cmd_office_word_set_run_formatting - DONE: {:?}", result);
    result
}
/// Set the paragraph formatting of the paragraph at the given block index.
#[tauri::command]
pub fn cmd_office_word_set_paragraph_formatting(
    session_id: String,
    task_id: String,
    file_id: String,
    index: usize,
    indent_left: Option<i32>,
    indent_right: Option<i32>,
    indent_first_line: Option<i32>,
    spacing_before: Option<i32>,
    spacing_after: Option<i32>,
    line_spacing: Option<i32>,
    line_spacing_rule: Option<f_word::FLineSpacingRule>,
    style_id: Option<String>,
    outline_level: Option<u32>,
) -> Result<(), String> {
    debug!("cmd_office_word_set_paragraph_formatting - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::word::set_paragraph_formatting(
        &session_id,
        &task_id,
        &file_id,
        index,
        indent_left,
        indent_right,
        indent_first_line,
        spacing_before,
        spacing_after,
        line_spacing,
        line_spacing_rule,
        style_id,
        outline_level,
    );
    debug!("cmd_office_word_set_paragraph_formatting - DONE: {:?}", result);
    result
}
/// Append a table at the end of the Word document body.
#[tauri::command]
pub fn cmd_office_word_append_table(session_id: String, task_id: String, file_id: String, rows: Vec<Vec<String>>) -> Result<(), String> {
    debug!("cmd_office_word_append_table - START: session_id={}, task_id={}, file_id={}, rows={}", session_id, task_id, file_id, rows.len());
    let result = crate::subsystem::word::append_table(&session_id, &task_id, &file_id, rows);
    debug!("cmd_office_word_append_table - DONE: {:?}", result);
    result
}
// ========================= PDF =========================
/// Get the PDF document data of a file inside a task.
#[tauri::command]
pub fn cmd_office_pdf_get_data(session_id: String, task_id: String, file_id: String) -> Result<f_pdf::FPdf, String> {
    debug!("cmd_office_pdf_get_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::pdf::get_pdf_data(&session_id, &task_id, &file_id);
    debug!("cmd_office_pdf_get_data - DONE: {:?}", result.is_ok());
    result
}
/// Replace the entire PDF document data of a file.
#[tauri::command]
pub fn cmd_office_pdf_save_data(session_id: String, task_id: String, file_id: String, pdf: f_pdf::FPdf) -> Result<(), String> {
    debug!("cmd_office_pdf_save_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::pdf::save_pdf_data(&session_id, &task_id, &file_id, pdf);
    debug!("cmd_office_pdf_save_data - DONE: {:?}", result);
    result
}
/// Append a new blank page at the end of the PDF document.
#[tauri::command]
pub fn cmd_office_pdf_append_page(session_id: String, task_id: String, file_id: String, width: f32, height: f32) -> Result<(), String> {
    debug!("cmd_office_pdf_append_page - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::pdf::append_page(&session_id, &task_id, &file_id, width, height);
    debug!("cmd_office_pdf_append_page - DONE: {:?}", result);
    result
}
/// Remove the page at the given index (0-based).
#[tauri::command]
pub fn cmd_office_pdf_remove_page(session_id: String, task_id: String, file_id: String, index: usize) -> Result<(), String> {
    debug!("cmd_office_pdf_remove_page - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::pdf::remove_page(&session_id, &task_id, &file_id, index);
    debug!("cmd_office_pdf_remove_page - DONE: {:?}", result);
    result
}
/// Set the rotation of the page at the given index.
#[tauri::command]
pub fn cmd_office_pdf_set_page_rotation(session_id: String, task_id: String, file_id: String, index: usize, rotation: u32) -> Result<(), String> {
    debug!(
        "cmd_office_pdf_set_page_rotation - START: session_id={}, task_id={}, file_id={}, index={}, rotation={}",
        session_id, task_id, file_id, index, rotation
    );
    let result = crate::subsystem::pdf::set_page_rotation(&session_id, &task_id, &file_id, index, rotation);
    debug!("cmd_office_pdf_set_page_rotation - DONE: {:?}", result);
    result
}
/// Append a text annotation to the page at the given index.
#[tauri::command]
pub fn cmd_office_pdf_add_text_annotation(
    session_id: String,
    task_id: String,
    file_id: String,
    page_index: usize,
    contents: String,
    author: String,
    rect: [f32; 4],
) -> Result<(), String> {
    debug!(
        "cmd_office_pdf_add_text_annotation - START: session_id={}, task_id={}, file_id={}, page_index={}",
        session_id, task_id, file_id, page_index
    );
    let result = crate::subsystem::pdf::add_text_annotation(&session_id, &task_id, &file_id, page_index, &contents, &author, rect);
    debug!("cmd_office_pdf_add_text_annotation - DONE: {:?}", result);
    result
}
/// Remove the annotation at the given index from the page at the given index.
#[tauri::command]
pub fn cmd_office_pdf_remove_annotation(
    session_id: String,
    task_id: String,
    file_id: String,
    page_index: usize,
    annotation_index: usize,
) -> Result<(), String> {
    debug!(
        "cmd_office_pdf_remove_annotation - START: session_id={}, task_id={}, file_id={}, page_index={}, annotation_index={}",
        session_id, task_id, file_id, page_index, annotation_index
    );
    let result = crate::subsystem::pdf::remove_annotation(&session_id, &task_id, &file_id, page_index, annotation_index);
    debug!("cmd_office_pdf_remove_annotation - DONE: {:?}", result);
    result
}
// ========================= PPT =========================
/// Get the PowerPoint presentation data of a file inside a task.
#[tauri::command]
pub fn cmd_office_ppt_get_data(session_id: String, task_id: String, file_id: String) -> Result<f_ppt::FPpt, String> {
    debug!("cmd_office_ppt_get_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::ppt::get_ppt_data(&session_id, &task_id, &file_id);
    debug!("cmd_office_ppt_get_data - DONE: {:?}", result.is_ok());
    result
}
/// Replace the entire PowerPoint presentation data of a file.
#[tauri::command]
pub fn cmd_office_ppt_save_data(session_id: String, task_id: String, file_id: String, ppt: f_ppt::FPpt) -> Result<(), String> {
    debug!("cmd_office_ppt_save_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::ppt::save_ppt_data(&session_id, &task_id, &file_id, ppt);
    debug!("cmd_office_ppt_save_data - DONE: {:?}", result);
    result
}
/// Append a new blank slide at the end of the presentation.
#[tauri::command]
pub fn cmd_office_ppt_append_slide(session_id: String, task_id: String, file_id: String) -> Result<(), String> {
    debug!("cmd_office_ppt_append_slide - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::ppt::append_slide(&session_id, &task_id, &file_id);
    debug!("cmd_office_ppt_append_slide - DONE: {:?}", result);
    result
}
/// Remove the slide at the given index (0-based).
#[tauri::command]
pub fn cmd_office_ppt_remove_slide(session_id: String, task_id: String, file_id: String, index: usize) -> Result<(), String> {
    debug!("cmd_office_ppt_remove_slide - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::ppt::remove_slide(&session_id, &task_id, &file_id, index);
    debug!("cmd_office_ppt_remove_slide - DONE: {:?}", result);
    result
}
/// Add a text box shape to the slide at the given index.
#[tauri::command]
pub fn cmd_office_ppt_add_text_box(
    session_id: String,
    task_id: String,
    file_id: String,
    slide_index: usize,
    text: String,
    x: i64,
    y: i64,
    width: u32,
    height: u32,
) -> Result<(), String> {
    debug!("cmd_office_ppt_add_text_box - START: session_id={}, task_id={}, file_id={}, slide_index={}", session_id, task_id, file_id, slide_index);
    let result = crate::subsystem::ppt::add_text_box(&session_id, &task_id, &file_id, slide_index, &text, x, y, width, height);
    debug!("cmd_office_ppt_add_text_box - DONE: {:?}", result);
    result
}
/// Set the solid background color of the slide at the given index.
#[tauri::command]
pub fn cmd_office_ppt_set_slide_background_color(
    session_id: String,
    task_id: String,
    file_id: String,
    slide_index: usize,
    color: String,
) -> Result<(), String> {
    debug!(
        "cmd_office_ppt_set_slide_background_color - START: session_id={}, task_id={}, file_id={}, slide_index={}",
        session_id, task_id, file_id, slide_index
    );
    let result = crate::subsystem::ppt::set_slide_background_color(&session_id, &task_id, &file_id, slide_index, &color);
    debug!("cmd_office_ppt_set_slide_background_color - DONE: {:?}", result);
    result
}
// ========================= EXCEL =========================
/// Get the Excel workbook data of a file inside a task.
#[tauri::command]
pub fn cmd_office_excel_get_data(session_id: String, task_id: String, file_id: String) -> Result<f_excel::FExcel, String> {
    debug!("cmd_office_excel_get_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::excel::get_excel_data(&session_id, &task_id, &file_id);
    debug!("cmd_office_excel_get_data - DONE: {:?}", result.is_ok());
    result
}
/// Replace the entire Excel workbook data of a file.
#[tauri::command]
pub fn cmd_office_excel_save_data(session_id: String, task_id: String, file_id: String, excel: f_excel::FExcel) -> Result<(), String> {
    debug!("cmd_office_excel_save_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::excel::save_excel_data(&session_id, &task_id, &file_id, excel);
    debug!("cmd_office_excel_save_data - DONE: {:?}", result);
    result
}
/// Append a new sheet at the end of the workbook.
#[tauri::command]
pub fn cmd_office_excel_append_sheet(session_id: String, task_id: String, file_id: String, name: String) -> Result<(), String> {
    debug!("cmd_office_excel_append_sheet - START: session_id={}, task_id={}, file_id={}, name={}", session_id, task_id, file_id, name);
    let result = crate::subsystem::excel::append_sheet(&session_id, &task_id, &file_id, &name);
    debug!("cmd_office_excel_append_sheet - DONE: {:?}", result);
    result
}
/// Remove the sheet at the given index (0-based).
#[tauri::command]
pub fn cmd_office_excel_remove_sheet(session_id: String, task_id: String, file_id: String, index: usize) -> Result<(), String> {
    debug!("cmd_office_excel_remove_sheet - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::excel::remove_sheet(&session_id, &task_id, &file_id, index);
    debug!("cmd_office_excel_remove_sheet - DONE: {:?}", result);
    result
}
/// Set the value of the cell at the given row / column (1-based) on the sheet at the given index.
#[tauri::command]
pub fn cmd_office_excel_set_cell_value(
    session_id: String,
    task_id: String,
    file_id: String,
    sheet_index: usize,
    row: u32,
    col: u32,
    value: f_excel::FCellValue,
) -> Result<(), String> {
    debug!(
        "cmd_office_excel_set_cell_value - START: session_id={}, task_id={}, file_id={}, sheet_index={}, row={}, col={}",
        session_id, task_id, file_id, sheet_index, row, col
    );
    let result = crate::subsystem::excel::set_cell_value(&session_id, &task_id, &file_id, sheet_index, row, col, value);
    debug!("cmd_office_excel_set_cell_value - DONE: {:?}", result);
    result
}
/// Set the font of the cell at the given row / column (1-based) on the sheet at the given index.
#[tauri::command]
pub fn cmd_office_excel_set_cell_font(
    session_id: String,
    task_id: String,
    file_id: String,
    sheet_index: usize,
    row: u32,
    col: u32,
    font: f_excel::FCellFont,
) -> Result<(), String> {
    debug!(
        "cmd_office_excel_set_cell_font - START: session_id={}, task_id={}, file_id={}, sheet_index={}, row={}, col={}",
        session_id, task_id, file_id, sheet_index, row, col
    );
    let result = crate::subsystem::excel::set_cell_font(&session_id, &task_id, &file_id, sheet_index, row, col, font);
    debug!("cmd_office_excel_set_cell_font - DONE: {:?}", result);
    result
}
/// Merge the cell range on the sheet at the given index. Range format: "A1:B2".
#[tauri::command]
pub fn cmd_office_excel_merge_cells(session_id: String, task_id: String, file_id: String, sheet_index: usize, range: String) -> Result<(), String> {
    debug!(
        "cmd_office_excel_merge_cells - START: session_id={}, task_id={}, file_id={}, sheet_index={}, range={}",
        session_id, task_id, file_id, sheet_index, range
    );
    let result = crate::subsystem::excel::merge_cells(&session_id, &task_id, &file_id, sheet_index, &range);
    debug!("cmd_office_excel_merge_cells - DONE: {:?}", result);
    result
}
/// Set the freeze pane of the sheet at the given index.
#[tauri::command]
pub fn cmd_office_excel_set_freeze_pane(
    session_id: String,
    task_id: String,
    file_id: String,
    sheet_index: usize,
    x_split: u32,
    y_split: u32,
    top_left_cell: String,
) -> Result<(), String> {
    debug!(
        "cmd_office_excel_set_freeze_pane - START: session_id={}, task_id={}, file_id={}, sheet_index={}",
        session_id, task_id, file_id, sheet_index
    );
    let result = crate::subsystem::excel::set_freeze_pane(&session_id, &task_id, &file_id, sheet_index, x_split, y_split, &top_left_cell);
    debug!("cmd_office_excel_set_freeze_pane - DONE: {:?}", result);
    result
}
/// Set the auto filter of the sheet at the given index.
#[tauri::command]
pub fn cmd_office_excel_set_auto_filter(
    session_id: String,
    task_id: String,
    file_id: String,
    sheet_index: usize,
    range: String,
) -> Result<(), String> {
    debug!(
        "cmd_office_excel_set_auto_filter - START: session_id={}, task_id={}, file_id={}, sheet_index={}, range={}",
        session_id, task_id, file_id, sheet_index, range
    );
    let result = crate::subsystem::excel::set_auto_filter(&session_id, &task_id, &file_id, sheet_index, &range);
    debug!("cmd_office_excel_set_auto_filter - DONE: {:?}", result);
    result
}
// ========================= MARKDOWN =========================
/// Get the Markdown document data of a file inside a task.
#[tauri::command]
pub fn cmd_office_md_get_data(session_id: String, task_id: String, file_id: String) -> Result<f_md::FMd, String> {
    debug!("cmd_office_md_get_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::md::get_md_data(&session_id, &task_id, &file_id);
    debug!("cmd_office_md_get_data - DONE: {:?}", result.is_ok());
    result
}
/// Replace the entire Markdown document data of a file.
#[tauri::command]
pub fn cmd_office_md_save_data(session_id: String, task_id: String, file_id: String, md: f_md::FMd) -> Result<(), String> {
    debug!("cmd_office_md_save_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::md::save_md_data(&session_id, &task_id, &file_id, md);
    debug!("cmd_office_md_save_data - DONE: {:?}", result);
    result
}
/// Append a heading at the end of the Markdown document.
#[tauri::command]
pub fn cmd_office_md_append_heading(session_id: String, task_id: String, file_id: String, level: u8, text: String) -> Result<(), String> {
    debug!("cmd_office_md_append_heading - START: session_id={}, task_id={}, file_id={}, level={}", session_id, task_id, file_id, level);
    let result = crate::subsystem::md::append_heading(&session_id, &task_id, &file_id, level, &text);
    debug!("cmd_office_md_append_heading - DONE: {:?}", result);
    result
}
/// Append a paragraph at the end of the Markdown document.
#[tauri::command]
pub fn cmd_office_md_append_paragraph(session_id: String, task_id: String, file_id: String, text: String) -> Result<(), String> {
    debug!("cmd_office_md_append_paragraph - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::md::append_paragraph(&session_id, &task_id, &file_id, &text);
    debug!("cmd_office_md_append_paragraph - DONE: {:?}", result);
    result
}
/// Append a fenced code block at the end of the Markdown document.
#[tauri::command]
pub fn cmd_office_md_append_code_block(
    session_id: String,
    task_id: String,
    file_id: String,
    language: Option<String>,
    code: String,
) -> Result<(), String> {
    debug!("cmd_office_md_append_code_block - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::md::append_code_block(&session_id, &task_id, &file_id, language.as_deref(), &code);
    debug!("cmd_office_md_append_code_block - DONE: {:?}", result);
    result
}
/// Append a list at the end of the Markdown document.
#[tauri::command]
pub fn cmd_office_md_append_list(session_id: String, task_id: String, file_id: String, ordered: bool, items: Vec<String>) -> Result<(), String> {
    debug!("cmd_office_md_append_list - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let items_ref: Vec<&str> = items.iter().map(|s| s.as_str()).collect();
    let result = crate::subsystem::md::append_list(&session_id, &task_id, &file_id, ordered, items_ref);
    debug!("cmd_office_md_append_list - DONE: {:?}", result);
    result
}
/// Append a table at the end of the Markdown document.
#[tauri::command]
pub fn cmd_office_md_append_table(
    session_id: String,
    task_id: String,
    file_id: String,
    header: Vec<String>,
    rows: Vec<Vec<String>>,
) -> Result<(), String> {
    debug!("cmd_office_md_append_table - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let header_ref: Vec<&str> = header.iter().map(|s| s.as_str()).collect();
    let rows_ref: Vec<Vec<&str>> = rows.iter().map(|r| r.iter().map(|s| s.as_str()).collect()).collect();
    let result = crate::subsystem::md::append_table(&session_id, &task_id, &file_id, header_ref, rows_ref);
    debug!("cmd_office_md_append_table - DONE: {:?}", result);
    result
}
/// Remove the block at the given index.
#[tauri::command]
pub fn cmd_office_md_remove_block(session_id: String, task_id: String, file_id: String, index: usize) -> Result<(), String> {
    debug!("cmd_office_md_remove_block - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let result = crate::subsystem::md::remove_block(&session_id, &task_id, &file_id, index);
    debug!("cmd_office_md_remove_block - DONE: {:?}", result);
    result
}
// ========================= TEX =========================
/// Get the LaTeX document data of a file inside a task.
#[tauri::command]
pub fn cmd_office_tex_get_data(session_id: String, task_id: String, file_id: String) -> Result<f_tex::FTex, String> {
    debug!("cmd_office_tex_get_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::tex::get_tex_data(&session_id, &task_id, &file_id);
    debug!("cmd_office_tex_get_data - DONE: {:?}", result.is_ok());
    result
}
/// Replace the entire LaTeX document data of a file.
#[tauri::command]
pub fn cmd_office_tex_save_data(session_id: String, task_id: String, file_id: String, tex: f_tex::FTex) -> Result<(), String> {
    debug!("cmd_office_tex_save_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::tex::save_tex_data(&session_id, &task_id, &file_id, tex);
    debug!("cmd_office_tex_save_data - DONE: {:?}", result);
    result
}
/// Append a section to the document hierarchy.
#[tauri::command]
pub fn cmd_office_tex_append_section(session_id: String, task_id: String, file_id: String, level: u8, title: String) -> Result<(), String> {
    debug!("cmd_office_tex_append_section - START: session_id={}, task_id={}, file_id={}, level={}", session_id, task_id, file_id, level);
    let result = crate::subsystem::tex::append_section(&session_id, &task_id, &file_id, level, &title);
    debug!("cmd_office_tex_append_section - DONE: {:?}", result);
    result
}
/// Append a preamble command (e.g. \usepackage{...}).
#[tauri::command]
pub fn cmd_office_tex_append_preamble_command(
    session_id: String,
    task_id: String,
    file_id: String,
    name: String,
    args: Vec<String>,
) -> Result<(), String> {
    debug!("cmd_office_tex_append_preamble_command - START: session_id={}, task_id={}, file_id={}, name={}", session_id, task_id, file_id, name);
    let args_ref: Vec<&str> = args.iter().map(|s| s.as_str()).collect();
    let result = crate::subsystem::tex::append_preamble_command(&session_id, &task_id, &file_id, &name, args_ref);
    debug!("cmd_office_tex_append_preamble_command - DONE: {:?}", result);
    result
}
/// Append a math formula to the document.
#[tauri::command]
pub fn cmd_office_tex_append_math(session_id: String, task_id: String, file_id: String, source: String, display: bool) -> Result<(), String> {
    debug!("cmd_office_tex_append_math - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::tex::append_math(&session_id, &task_id, &file_id, &source, display);
    debug!("cmd_office_tex_append_math - DONE: {:?}", result);
    result
}
/// Set the document class command.
#[tauri::command]
pub fn cmd_office_tex_set_document_class(
    session_id: String,
    task_id: String,
    file_id: String,
    class_name: String,
    options: Vec<String>,
) -> Result<(), String> {
    debug!(
        "cmd_office_tex_set_document_class - START: session_id={}, task_id={}, file_id={}, class_name={}",
        session_id, task_id, file_id, class_name
    );
    let options_ref: Vec<&str> = options.iter().map(|s| s.as_str()).collect();
    let result = crate::subsystem::tex::set_document_class(&session_id, &task_id, &file_id, &class_name, options_ref);
    debug!("cmd_office_tex_set_document_class - DONE: {:?}", result);
    result
}
/// Replace the body environment content.
#[tauri::command]
pub fn cmd_office_tex_set_body_content(session_id: String, task_id: String, file_id: String, content: String) -> Result<(), String> {
    debug!("cmd_office_tex_set_body_content - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let result = crate::subsystem::tex::set_body_content(&session_id, &task_id, &file_id, &content);
    debug!("cmd_office_tex_set_body_content - DONE: {:?}", result);
    result
}
