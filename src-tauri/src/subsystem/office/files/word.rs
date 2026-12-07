//! Word document operations: contract layer over the f_word engine.
use crate::subsystem::{OfficeFileContent, OfficeFileEntry, OfficeSessionMetadata, OFFICE_FILE_CONTENT_CACHE, OFFICE_SESSION_METADATA_CACHE};
use f_word::{
    FBlock, FBody, FLineSpacingRule, FParagraph, FParagraphAlignment, FParagraphProperties, FRun, FRunProperties, FTable, FTableCell, FTableRow,
    FWord,
};
use log::debug;
/// Get the Word document data of a file inside a task.
pub fn get_word_data(session_id: &str, task_id: &str, file_id: &str) -> Result<FWord, String> {
    debug!("get_word_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let content = OFFICE_FILE_CONTENT_CACHE.get_clone(session_id, task_id, file_id)?;
    match content {
        OfficeFileContent::Word { word } => Ok(word),
        _ => Err(format!("File {} is not a Word document", file_id)),
    }
}
/// Replace the entire Word document data of a file.
pub fn save_word_data(session_id: &str, task_id: &str, file_id: &str, word: FWord) -> Result<(), String> {
    debug!("save_word_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    OFFICE_FILE_CONTENT_CACHE.update(session_id, task_id, file_id, move |content| {
        *content = OfficeFileContent::word(word);
        Ok(())
    })?;
    // Update file timestamp in session metadata
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.update_timestamp();
        Ok(())
    })?;
    Ok(())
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
    debug!("set_paragraph_alignment - START: session_id={}, task_id={}, file_id={}, index={:?}", session_id, task_id, file_id, index);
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
/// Set the run formatting of the paragraph at the given block index.
pub fn set_run_formatting(
    session_id: &str,
    task_id: &str,
    file_id: &str,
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
    debug!("set_run_formatting - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut word = get_word_data(session_id, task_id, file_id)?;
    if index >= word.body.blocks.len() {
        return Err(format!("Block index out of range: {}", index));
    }
    match &mut word.body.blocks[index] {
        FBlock::Paragraph(p) => {
            if p.runs.is_empty() {
                p.runs.push(FRun { text: String::new(), properties: FRunProperties::default(), raw_xml: None });
            }
            for run in &mut p.runs {
                if let Some(ref v) = bold {
                    run.properties.bold = Some(*v);
                }
                if let Some(ref v) = italic {
                    run.properties.italic = Some(*v);
                }
                if let Some(ref v) = underline {
                    run.properties.underline = Some(*v);
                }
                if let Some(ref v) = strike {
                    run.properties.strike = Some(*v);
                }
                if let Some(ref v) = font_family {
                    run.properties.font_family = Some(v.clone());
                }
                if let Some(ref v) = size {
                    run.properties.size = Some(*v);
                }
                if let Some(ref v) = color {
                    run.properties.color = Some(v.clone());
                }
                if let Some(ref v) = highlight {
                    run.properties.highlight = Some(v.clone());
                }
                if let Some(ref v) = superscript {
                    run.properties.vert_align = if *v { Some(f_word::FVerticalAlign::Superscript) } else { Some(f_word::FVerticalAlign::Baseline) };
                }
                if let Some(ref v) = subscript {
                    run.properties.vert_align = if *v { Some(f_word::FVerticalAlign::Subscript) } else { Some(f_word::FVerticalAlign::Baseline) };
                }
            }
        }
        _ => return Err(format!("Block at index {} is not a paragraph", index)),
    }
    save_word_data(session_id, task_id, file_id, word)
}
/// Set the paragraph formatting of the paragraph at the given block index.
pub fn set_paragraph_formatting(
    session_id: &str,
    task_id: &str,
    file_id: &str,
    index: usize,
    indent_left: Option<i32>,
    indent_right: Option<i32>,
    indent_first_line: Option<i32>,
    spacing_before: Option<i32>,
    spacing_after: Option<i32>,
    line_spacing: Option<i32>,
    line_spacing_rule: Option<FLineSpacingRule>,
    style_id: Option<String>,
    outline_level: Option<u32>,
) -> Result<(), String> {
    debug!("set_paragraph_formatting - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut word = get_word_data(session_id, task_id, file_id)?;
    if index >= word.body.blocks.len() {
        return Err(format!("Block index out of range: {}", index));
    }
    match &mut word.body.blocks[index] {
        FBlock::Paragraph(p) => {
            if let Some(ref v) = indent_left {
                p.properties.indent_left = Some(*v);
            }
            if let Some(ref v) = indent_right {
                p.properties.indent_right = Some(*v);
            }
            if let Some(ref v) = indent_first_line {
                p.properties.indent_first_line = Some(*v);
            }
            if let Some(ref v) = spacing_before {
                p.properties.spacing_before = Some(*v);
            }
            if let Some(ref v) = spacing_after {
                p.properties.spacing_after = Some(*v);
            }
            if let Some(ref v) = line_spacing {
                p.properties.line_spacing = Some(*v);
            }
            if let Some(ref v) = line_spacing_rule {
                p.properties.line_spacing_rule = Some(*v);
            }
            if let Some(ref v) = style_id {
                p.properties.style_id = Some(v.clone());
            }
            if let Some(ref v) = outline_level {
                p.properties.outline_level = Some(*v);
            }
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
