//! LaTeX document operations: contract layer over the f_tex engine.
use crate::subsystem::{OfficeFileContent, OfficeFileEntry, OfficeSessionMetadata, OFFICE_SESSION_METADATA_CACHE};
use f_tex::{FCommand, FEnvironment, FMath, FSection, FTex};
use log::debug;
/// Get the LaTeX document data of a file inside a task.
pub fn get_tex_data(session_id: &str, task_id: &str, file_id: &str) -> Result<FTex, String> {
    debug!("get_tex_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let task = metadata.get_task(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
    let file = task.get_file(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
    match &file.content {
        OfficeFileContent::Tex { tex } => Ok(tex.clone()),
        _ => Err(format!("File {} is not a LaTeX document", file_id)),
    }
}
/// Replace the entire LaTeX document data of a file.
pub fn save_tex_data(session_id: &str, task_id: &str, file_id: &str, tex: FTex) -> Result<(), String> {
    debug!("save_tex_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.content = OfficeFileContent::tex(tex);
        file.update_timestamp();
        Ok(())
    })
}
/// Append a section to the document hierarchy.
pub fn append_section(session_id: &str, task_id: &str, file_id: &str, level: u8, title: &str) -> Result<(), String> {
    debug!("append_section - START: session_id={}, task_id={}, file_id={}, level={}", session_id, task_id, file_id, level);
    let mut doc = get_tex_data(session_id, task_id, file_id)?;
    let section = FSection { level, title: title.to_string(), label: None, numbered: true, children: Vec::new(), raw: None };
    doc.sections.push(section);
    save_tex_data(session_id, task_id, file_id, doc)
}
/// Append a preamble command (e.g. \usepackage{...}).
pub fn append_preamble_command(session_id: &str, task_id: &str, file_id: &str, name: &str, args: Vec<&str>) -> Result<(), String> {
    debug!("append_preamble_command - START: session_id={}, task_id={}, file_id={}, name={}", session_id, task_id, file_id, name);
    let mut doc = get_tex_data(session_id, task_id, file_id)?;
    let command =
        FCommand { name: name.to_string(), args: args.into_iter().map(|s| s.to_string()).collect(), opt_args: Vec::new(), starred: false, raw: None };
    doc.preamble.push(command);
    save_tex_data(session_id, task_id, file_id, doc)
}
/// Append a math formula to the document.
pub fn append_math(session_id: &str, task_id: &str, file_id: &str, source: &str, display: bool) -> Result<(), String> {
    debug!("append_math - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut doc = get_tex_data(session_id, task_id, file_id)?;
    let math = FMath { source: source.to_string(), display, numbered: false, environment: None, raw: None };
    doc.math.push(math);
    save_tex_data(session_id, task_id, file_id, doc)
}
/// Set the document class command.
pub fn set_document_class(session_id: &str, task_id: &str, file_id: &str, class_name: &str, options: Vec<&str>) -> Result<(), String> {
    debug!("set_document_class - START: session_id={}, task_id={}, file_id={}, class_name={}", session_id, task_id, file_id, class_name);
    let mut doc = get_tex_data(session_id, task_id, file_id)?;
    doc.document_class = Some(FCommand {
        name: class_name.to_string(),
        args: Vec::new(),
        opt_args: options.into_iter().map(|s| s.to_string()).collect(),
        starred: false,
        raw: None,
    });
    save_tex_data(session_id, task_id, file_id, doc)
}
/// Replace the body environment content.
pub fn set_body_content(session_id: &str, task_id: &str, file_id: &str, content: &str) -> Result<(), String> {
    debug!("set_body_content - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut doc = get_tex_data(session_id, task_id, file_id)?;
    doc.body = Some(FEnvironment {
        name: "document".to_string(),
        args: Vec::new(),
        opt_args: Vec::new(),
        content: content.to_string(),
        children: Vec::new(),
        raw: None,
    });
    save_tex_data(session_id, task_id, file_id, doc)
}
