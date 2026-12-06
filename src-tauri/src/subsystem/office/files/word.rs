//! Word document operations: contract layer over the f_word engine.
use crate::subsystem::{OfficeFileContent, OfficeFileEntry, OfficeSessionMetadata, OFFICE_SESSION_METADATA_CACHE};
use f_word::{FBlock, FBody, FParagraph, FParagraphAlignment, FParagraphProperties, FRun, FRunProperties, FTable, FTableCell, FTableRow, FWord};
use log::debug;
/// Get the Word document data of a file inside a task.
pub fn get_word_data(session_id: &str, task_id: &str, file_id: &str) -> Result<FWord, String> {
    debug!("get_word_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let task = metadata.get_task(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
    let file = task.get_file(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
    match &file.content {
        OfficeFileContent::Word { word } => Ok(word.clone()),
        _ => Err(format!("File {} is not a Word document", file_id)),
    }
}
/// Replace the entire Word document data of a file.
pub fn save_word_data(session_id: &str, task_id: &str, file_id: &str, word: FWord) -> Result<(), String> {
    debug!("save_word_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.content = OfficeFileContent::word(word);
        file.update_timestamp();
        Ok(())
    })
}
/// Append a paragraph at the end of the document body.
pub fn append_paragraph(session_id: &str, task_id: &str, file_id: &str, text: &str) -> Result<(), String> {
    debug!("append_paragraph - START: session_id={}, task_id={}, file_id={}, text={}", session_id, task_id, file_id, text);
    let mut word = get_word_data(session_id, task_id, file_id)?;
    let run = FRun { text: text.to_string(), properties: FRunProperties::default(), raw_xml: None };
    let paragraph = FParagraph { runs: vec![run], properties: FParagraphProperties::default(), hyperlinks: Vec::new(), raw_xml: None };
    word.body.blocks.push(FBlock::Paragraph(paragraph));
    save_word_data(session_id, task_id, file_id, word)
}
/// Insert a paragraph at the given block index.
pub fn insert_paragraph(session_id: &str, task_id: &str, file_id: &str, index: usize, text: &str) -> Result<(), String> {
    debug!("insert_paragraph - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut word = get_word_data(session_id, task_id, file_id)?;
    let run = FRun { text: text.to_string(), properties: FRunProperties::default(), raw_xml: None };
    let paragraph = FParagraph { runs: vec![run], properties: FParagraphProperties::default(), hyperlinks: Vec::new(), raw_xml: None };
    let idx = index.min(word.body.blocks.len());
    word.body.blocks.insert(idx, FBlock::Paragraph(paragraph));
    save_word_data(session_id, task_id, file_id, word)
}
/// Remove the block at the given index.
pub fn remove_block(session_id: &str, task_id: &str, file_id: &str, index: usize) -> Result<(), String> {
    debug!("remove_block - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut word = get_word_data(session_id, task_id, file_id)?;
    if index >= word.body.blocks.len() {
        return Err(format!("Block index out of range: {}", index));
    }
    word.body.blocks.remove(index);
    save_word_data(session_id, task_id, file_id, word)
}
/// Update the text of the paragraph at the given block index.
pub fn update_paragraph_text(session_id: &str, task_id: &str, file_id: &str, index: usize, text: &str) -> Result<(), String> {
    debug!("update_paragraph_text - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut word = get_word_data(session_id, task_id, file_id)?;
    if index >= word.body.blocks.len() {
        return Err(format!("Block index out of range: {}", index));
    }
    match &mut word.body.blocks[index] {
        FBlock::Paragraph(p) => {
            let run = FRun { text: text.to_string(), properties: FRunProperties::default(), raw_xml: None };
            p.runs = vec![run];
        }
        _ => return Err(format!("Block at index {} is not a paragraph", index)),
    }
    save_word_data(session_id, task_id, file_id, word)
}
/// Set the alignment of the paragraph at the given block index.
pub fn set_paragraph_alignment(session_id: &str, task_id: &str, file_id: &str, index: usize, alignment: FParagraphAlignment) -> Result<(), String> {
    debug!("set_paragraph_alignment - START: session_id={}, task_id={}, file_id={}, index={:?}", session_id, task_id, file_id, alignment);
    let mut word = get_word_data(session_id, task_id, file_id)?;
    if index >= word.body.blocks.len() {
        return Err(format!("Block index out of range: {}", index));
    }
    match &mut word.body.blocks[index] {
        FBlock::Paragraph(p) => {
            p.properties.alignment = alignment;
        }
        _ => return Err(format!("Block at index {} is not a paragraph", index)),
    }
    save_word_data(session_id, task_id, file_id, word)
}
/// Append a table at the end of the document body.
pub fn append_table(session_id: &str, task_id: &str, file_id: &str, rows: Vec<Vec<String>>) -> Result<(), String> {
    debug!("append_table - START: session_id={}, task_id={}, file_id={}, rows={}", session_id, task_id, file_id, rows.len());
    let mut word = get_word_data(session_id, task_id, file_id)?;
    let table_rows: Vec<FTableRow> = rows
        .into_iter()
        .map(|cells| FTableRow {
            cells: cells
                .into_iter()
                .map(|text| FTableCell {
                    grid_span: 1,
                    vertical_merge: None,
                    properties: Default::default(),
                    paragraphs: vec![FParagraph {
                        runs: vec![FRun { text, properties: FRunProperties::default(), raw_xml: None }],
                        properties: FParagraphProperties::default(),
                        hyperlinks: Vec::new(),
                        raw_xml: None,
                    }],
                    tables: Vec::new(),
                })
                .collect(),
            properties: Default::default(),
            raw_xml: None,
        })
        .collect();
    let table = FTable { rows: table_rows, properties: Default::default(), grid_columns: Vec::new(), raw_xml: None };
    word.body.blocks.push(FBlock::Table(table));
    save_word_data(session_id, task_id, file_id, word)
}
