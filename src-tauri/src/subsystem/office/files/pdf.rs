//! PDF document operations: contract layer over the f_pdf engine.
use crate::subsystem::{OfficeFileContent, OfficeFileEntry, OfficeSessionMetadata, OFFICE_SESSION_METADATA_CACHE};
use f_pdf::{FAnnotation, FAnnotationFlags, FBorderStyle, FContent, FPage, FPdf};
use log::debug;
/// Get the PDF document data of a file inside a task.
pub fn get_pdf_data(session_id: &str, task_id: &str, file_id: &str) -> Result<FPdf, String> {
    debug!("get_pdf_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let task = metadata.get_task(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
    let file = task.get_file(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
    match &file.content {
        OfficeFileContent::Pdf { pdf } => Ok(pdf.clone()),
        _ => Err(format!("File {} is not a PDF document", file_id)),
    }
}
/// Replace the entire PDF document data of a file.
pub fn save_pdf_data(session_id: &str, task_id: &str, file_id: &str, pdf: FPdf) -> Result<(), String> {
    debug!("save_pdf_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.content = OfficeFileContent::pdf(pdf);
        file.update_timestamp();
        Ok(())
    })
}
/// Append a new blank page at the end of the document.
pub fn append_page(session_id: &str, task_id: &str, file_id: &str, width: f32, height: f32) -> Result<(), String> {
    debug!("append_page - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut pdf = get_pdf_data(session_id, task_id, file_id)?;
    let page_number = (pdf.pages.len() as u32) + 1;
    let page = FPage {
        page_number,
        media_box: [0.0, 0.0, width, height],
        crop_box: None,
        rotation: 0,
        contents: Vec::new(),
        resources: None,
        annotations: Vec::new(),
        raw_dict: None,
    };
    pdf.pages.push(page);
    save_pdf_data(session_id, task_id, file_id, pdf)
}
/// Remove the page at the given index (0-based).
pub fn remove_page(session_id: &str, task_id: &str, file_id: &str, index: usize) -> Result<(), String> {
    debug!("remove_page - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut pdf = get_pdf_data(session_id, task_id, file_id)?;
    if index >= pdf.pages.len() {
        return Err(format!("Page index out of range: {}", index));
    }
    pdf.pages.remove(index);
    // Re-number remaining pages.
    for (i, page) in pdf.pages.iter_mut().enumerate() {
        page.page_number = (i as u32) + 1;
    }
    save_pdf_data(session_id, task_id, file_id, pdf)
}
/// Set the rotation of the page at the given index.
pub fn set_page_rotation(session_id: &str, task_id: &str, file_id: &str, index: usize, rotation: u32) -> Result<(), String> {
    debug!("set_page_rotation - START: session_id={}, task_id={}, file_id={}, index={}, rotation={}", session_id, task_id, file_id, index, rotation);
    let mut pdf = get_pdf_data(session_id, task_id, file_id)?;
    if index >= pdf.pages.len() {
        return Err(format!("Page index out of range: {}", index));
    }
    pdf.pages[index].rotation = rotation;
    save_pdf_data(session_id, task_id, file_id, pdf)
}
/// Append a text annotation to the page at the given index.
pub fn add_text_annotation(
    session_id: &str,
    task_id: &str,
    file_id: &str,
    page_index: usize,
    contents: &str,
    author: &str,
    rect: [f32; 4],
) -> Result<(), String> {
    debug!("add_text_annotation - START: session_id={}, task_id={}, file_id={}, page_index={}", session_id, task_id, file_id, page_index);
    let mut pdf = get_pdf_data(session_id, task_id, file_id)?;
    if page_index >= pdf.pages.len() {
        return Err(format!("Page index out of range: {}", page_index));
    }
    let annotation = FAnnotation {
        annot_type: "Text".to_string(),
        rect,
        contents: Some(contents.to_string()),
        author: Some(author.to_string()),
        subject: None,
        creation_date: None,
        modification_date: None,
        name: None,
        flags: FAnnotationFlags::default(),
        border: Some(FBorderStyle { width: 0.0, style: "Solid".to_string(), dash_pattern: Vec::new() }),
        color: None,
        destination: None,
        action: None,
        appearance: None,
        raw_dict: None,
    };
    pdf.pages[page_index].annotations.push(annotation);
    save_pdf_data(session_id, task_id, file_id, pdf)
}
/// Remove the annotation at the given index from the page at the given index.
pub fn remove_annotation(session_id: &str, task_id: &str, file_id: &str, page_index: usize, annotation_index: usize) -> Result<(), String> {
    debug!(
        "remove_annotation - START: session_id={}, task_id={}, file_id={}, page_index={}, annotation_index={}",
        session_id, task_id, file_id, page_index, annotation_index
    );
    let mut pdf = get_pdf_data(session_id, task_id, file_id)?;
    if page_index >= pdf.pages.len() {
        return Err(format!("Page index out of range: {}", page_index));
    }
    if annotation_index >= pdf.pages[page_index].annotations.len() {
        return Err(format!("Annotation index out of range: {}", annotation_index));
    }
    pdf.pages[page_index].annotations.remove(annotation_index);
    save_pdf_data(session_id, task_id, file_id, pdf)
}
