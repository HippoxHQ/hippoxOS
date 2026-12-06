//! Excel workbook operations: contract layer over the f_excel engine.
use crate::subsystem::{OfficeFileContent, OfficeFileEntry, OfficeSessionMetadata, OFFICE_SESSION_METADATA_CACHE};
use f_excel::{
    FAutoFilter, FCell, FCellAlignment, FCellBorder, FCellBorders, FCellFill, FCellFont, FCellStyle, FCellValue, FExcel, FFreezePane, FRow, FSheet,
};
use log::debug;
/// Get the Excel workbook data of a file inside a task.
pub fn get_excel_data(session_id: &str, task_id: &str, file_id: &str) -> Result<FExcel, String> {
    debug!("get_excel_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let task = metadata.get_task(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
    let file = task.get_file(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
    match &file.content {
        OfficeFileContent::Excel { excel } => Ok(excel.clone()),
        _ => Err(format!("File {} is not an Excel workbook", file_id)),
    }
}
/// Replace the entire Excel workbook data of a file.
pub fn save_excel_data(session_id: &str, task_id: &str, file_id: &str, excel: FExcel) -> Result<(), String> {
    debug!("save_excel_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.content = OfficeFileContent::excel(excel);
        file.update_timestamp();
        Ok(())
    })
}
/// Append a new sheet at the end of the workbook.
pub fn append_sheet(session_id: &str, task_id: &str, file_id: &str, name: &str) -> Result<(), String> {
    debug!("append_sheet - START: session_id={}, task_id={}, file_id={}, name={}", session_id, task_id, file_id, name);
    let mut excel = get_excel_data(session_id, task_id, file_id)?;
    let sheet = FSheet {
        name: name.to_string(),
        relationship_id: format!("rId{}", excel.sheets.len() + 1),
        path: format!("xl/worksheets/sheet{}.xml", excel.sheets.len() + 1),
        rows: Vec::new(),
        column_widths: Vec::new(),
        merged_cells: Vec::new(),
        styles: Vec::new(),
        freeze: None,
        autofilter: None,
        data_validations: Vec::new(),
        conditional_formats: Vec::new(),
        print: None,
        protection: None,
        hyperlinks: Vec::new(),
        comments: Vec::new(),
        drawings: Vec::new(),
        tables: Vec::new(),
        pivots: Vec::new(),
        raw_xml: None,
    };
    excel.sheets.push(sheet);
    save_excel_data(session_id, task_id, file_id, excel)
}
/// Remove the sheet at the given index (0-based).
pub fn remove_sheet(session_id: &str, task_id: &str, file_id: &str, index: usize) -> Result<(), String> {
    debug!("remove_sheet - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut excel = get_excel_data(session_id, task_id, file_id)?;
    if index >= excel.sheets.len() {
        return Err(format!("Sheet index out of range: {}", index));
    }
    excel.sheets.remove(index);
    save_excel_data(session_id, task_id, file_id, excel)
}
/// Set the value of the cell at the given row / column (1-based) on the sheet at the given index.
pub fn set_cell_value(
    session_id: &str,
    task_id: &str,
    file_id: &str,
    sheet_index: usize,
    row: u32,
    col: u32,
    value: FCellValue,
) -> Result<(), String> {
    debug!(
        "set_cell_value - START: session_id={}, task_id={}, file_id={}, sheet_index={}, row={}, col={}",
        session_id, task_id, file_id, sheet_index, row, col
    );
    let mut excel = get_excel_data(session_id, task_id, file_id)?;
    if sheet_index >= excel.sheets.len() {
        return Err(format!("Sheet index out of range: {}", sheet_index));
    }
    let sheet = &mut excel.sheets[sheet_index];
    // Find or create the row.
    let row_idx = sheet.rows.iter().position(|r| r.index == row);
    let row_ref = match row_idx {
        Some(idx) => &mut sheet.rows[idx],
        None => {
            sheet.rows.push(FRow { index: row, cells: Vec::new(), height: None, style_id: None, raw_xml: None });
            sheet.rows.last_mut().unwrap()
        }
    };
    // Find or create the cell.
    let cell_ref = format!("{}{}", col_to_letter(col), row);
    let cell_idx = row_ref.cells.iter().position(|c| c.reference == cell_ref);
    match cell_idx {
        Some(idx) => {
            row_ref.cells[idx].value = value;
        }
        None => {
            row_ref.cells.push(FCell { reference: cell_ref, value, style_id: None, formula: None, raw_xml: None });
        }
    }
    save_excel_data(session_id, task_id, file_id, excel)
}
/// Set the font of the cell at the given row / column (1-based) on the sheet at the given index.
pub fn set_cell_font(session_id: &str, task_id: &str, file_id: &str, sheet_index: usize, row: u32, col: u32, font: FCellFont) -> Result<(), String> {
    debug!(
        "set_cell_font - START: session_id={}, task_id={}, file_id={}, sheet_index={}, row={}, col={}",
        session_id, task_id, file_id, sheet_index, row, col
    );
    let mut excel = get_excel_data(session_id, task_id, file_id)?;
    if sheet_index >= excel.sheets.len() {
        return Err(format!("Sheet index out of range: {}", sheet_index));
    }
    let sheet = &mut excel.sheets[sheet_index];
    let cell_ref = format!("{}{}", col_to_letter(col), row);
    if let Some(row_ref) = sheet.rows.iter_mut().find(|r| r.index == row) {
        if let Some(cell) = row_ref.cells.iter_mut().find(|c| c.reference == cell_ref) {
            cell.style_id = Some(sheet.styles.len() as u32);
            sheet.styles.push(FCellStyle { name: None, format: None, font: Some(font), fill: None, borders: None, alignment: None, raw_xml: None });
        }
    }
    save_excel_data(session_id, task_id, file_id, excel)
}
/// Merge the cell range on the sheet at the given index. Range format: "A1:B2".
pub fn merge_cells(session_id: &str, task_id: &str, file_id: &str, sheet_index: usize, range: &str) -> Result<(), String> {
    debug!("merge_cells - START: session_id={}, task_id={}, file_id={}, sheet_index={}, range={}", session_id, task_id, file_id, sheet_index, range);
    let mut excel = get_excel_data(session_id, task_id, file_id)?;
    if sheet_index >= excel.sheets.len() {
        return Err(format!("Sheet index out of range: {}", sheet_index));
    }
    excel.sheets[sheet_index].merged_cells.push(range.to_string());
    save_excel_data(session_id, task_id, file_id, excel)
}
/// Set the freeze pane of the sheet at the given index.
pub fn set_freeze_pane(
    session_id: &str,
    task_id: &str,
    file_id: &str,
    sheet_index: usize,
    x_split: u32,
    y_split: u32,
    top_left_cell: &str,
) -> Result<(), String> {
    debug!("set_freeze_pane - START: session_id={}, task_id={}, file_id={}, sheet_index={}", session_id, task_id, file_id, sheet_index);
    let mut excel = get_excel_data(session_id, task_id, file_id)?;
    if sheet_index >= excel.sheets.len() {
        return Err(format!("Sheet index out of range: {}", sheet_index));
    }
    excel.sheets[sheet_index].freeze = Some(FFreezePane {
        top_left_cell: Some(top_left_cell.to_string()),
        x_split: Some(x_split),
        y_split: Some(y_split),
        active_pane: None,
        raw_xml: None,
    });
    save_excel_data(session_id, task_id, file_id, excel)
}
/// Set the auto filter of the sheet at the given index.
pub fn set_auto_filter(session_id: &str, task_id: &str, file_id: &str, sheet_index: usize, range: &str) -> Result<(), String> {
    debug!(
        "set_auto_filter - START: session_id={}, task_id={}, file_id={}, sheet_index={}, range={}",
        session_id, task_id, file_id, sheet_index, range
    );
    let mut excel = get_excel_data(session_id, task_id, file_id)?;
    if sheet_index >= excel.sheets.len() {
        return Err(format!("Sheet index out of range: {}", sheet_index));
    }
    excel.sheets[sheet_index].autofilter = Some(FAutoFilter { range: range.to_string(), columns: Vec::new(), raw_xml: None });
    save_excel_data(session_id, task_id, file_id, excel)
}
/// Convert a 1-based column number to its letter representation (1 -> A, 27 -> AA).
fn col_to_letter(col: u32) -> String {
    let mut result = String::new();
    let mut n = col;
    while n > 0 {
        n -= 1;
        result.insert(0, (b'A' + (n % 26) as u8) as char);
        n /= 26;
    }
    result
}
