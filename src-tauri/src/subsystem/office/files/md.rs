//! Markdown document operations: contract layer over the f_md engine.
use crate::subsystem::{OfficeFileContent, OfficeFileEntry, OfficeSessionMetadata, OFFICE_SESSION_METADATA_CACHE};
use f_md::{FBlock, FCodeBlock, FHeading, FInline, FList, FListItem, FMd, FParagraph, FTable, FTableCell, FTableRow, FText};
use log::debug;
/// Get the Markdown document data of a file inside a task.
pub fn get_md_data(session_id: &str, task_id: &str, file_id: &str) -> Result<FMd, String> {
    debug!("get_md_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let task = metadata.get_task(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
    let file = task.get_file(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
    match &file.content {
        OfficeFileContent::Md { md } => Ok(md.clone()),
        _ => Err(format!("File {} is not a Markdown document", file_id)),
    }
}
/// Replace the entire Markdown document data of a file.
pub fn save_md_data(session_id: &str, task_id: &str, file_id: &str, md: FMd) -> Result<(), String> {
    debug!("save_md_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.content = OfficeFileContent::md(md);
        file.update_timestamp();
        Ok(())
    })
}
/// Append a heading at the end of the document.
pub fn append_heading(session_id: &str, task_id: &str, file_id: &str, level: u8, text: &str) -> Result<(), String> {
    debug!("append_heading - START: session_id={}, task_id={}, file_id={}, level={}", session_id, task_id, file_id, level);
    let mut doc = get_md_data(session_id, task_id, file_id)?;
    let heading = FHeading {
        level,
        inlines: vec![FInline::Text(FText { text: text.to_string(), bold: false, italic: false, strike: false, raw: None })],
        raw: None,
    };
    doc.blocks.push(FBlock::Heading(heading));
    save_md_data(session_id, task_id, file_id, doc)
}
/// Append a paragraph at the end of the document.
pub fn append_paragraph(session_id: &str, task_id: &str, file_id: &str, text: &str) -> Result<(), String> {
    debug!("append_paragraph - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut doc = get_md_data(session_id, task_id, file_id)?;
    let paragraph = FParagraph {
        inlines: vec![FInline::Text(FText { text: text.to_string(), bold: false, italic: false, strike: false, raw: None })],
        raw: None,
    };
    doc.blocks.push(FBlock::Paragraph(paragraph));
    save_md_data(session_id, task_id, file_id, doc)
}
/// Append a fenced code block at the end of the document.
pub fn append_code_block(session_id: &str, task_id: &str, file_id: &str, language: Option<&str>, code: &str) -> Result<(), String> {
    debug!("append_code_block - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut doc = get_md_data(session_id, task_id, file_id)?;
    let code_block = FCodeBlock { language: language.map(|s| s.to_string()), code: code.to_string(), raw: None };
    doc.blocks.push(FBlock::CodeBlock(code_block));
    save_md_data(session_id, task_id, file_id, doc)
}
/// Append a list at the end of the document.
pub fn append_list(session_id: &str, task_id: &str, file_id: &str, ordered: bool, items: Vec<&str>) -> Result<(), String> {
    debug!("append_list - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut doc = get_md_data(session_id, task_id, file_id)?;
    let list_items: Vec<FListItem> = items
        .into_iter()
        .map(|text| FListItem {
            inlines: vec![FInline::Text(FText { text: text.to_string(), bold: false, italic: false, strike: false, raw: None })],
            children: Vec::new(),
            task: None,
            raw: None,
        })
        .collect();
    let list = FList { ordered, start: 1, items: list_items, raw: None };
    doc.blocks.push(FBlock::List(list));
    save_md_data(session_id, task_id, file_id, doc)
}
/// Append a table at the end of the document.
pub fn append_table(session_id: &str, task_id: &str, file_id: &str, header: Vec<&str>, rows: Vec<Vec<&str>>) -> Result<(), String> {
    debug!("append_table - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut doc = get_md_data(session_id, task_id, file_id)?;
    let header_row = FTableRow {
        cells: header
            .into_iter()
            .map(|text| FTableCell {
                inlines: vec![FInline::Text(FText { text: text.to_string(), bold: false, italic: false, strike: false, raw: None })],
                align: None,
            })
            .collect(),
    };
    let body_rows: Vec<FTableRow> = rows
        .into_iter()
        .map(|row| FTableRow {
            cells: row
                .into_iter()
                .map(|text| FTableCell {
                    inlines: vec![FInline::Text(FText { text: text.to_string(), bold: false, italic: false, strike: false, raw: None })],
                    align: None,
                })
                .collect(),
        })
        .collect();
    let table = FTable { header: header_row, rows: body_rows, aligns: Vec::new(), raw: None };
    doc.blocks.push(FBlock::Table(table));
    save_md_data(session_id, task_id, file_id, doc)
}
/// Remove the block at the given index.
pub fn remove_block(session_id: &str, task_id: &str, file_id: &str, index: usize) -> Result<(), String> {
    debug!("remove_block - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut doc = get_md_data(session_id, task_id, file_id)?;
    if index >= doc.blocks.len() {
        return Err(format!("Block index out of range: {}", index));
    }
    doc.blocks.remove(index);
    save_md_data(session_id, task_id, file_id, doc)
}
