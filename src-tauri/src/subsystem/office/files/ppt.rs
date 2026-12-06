//! PowerPoint presentation operations: contract layer over the f_ppt engine.
use crate::subsystem::{OfficeFileContent, OfficeFileEntry, OfficeSessionMetadata, OFFICE_SESSION_METADATA_CACHE};
use f_ppt::{
    FBackground, FBackgroundType, FPpt, FRun, FRunProperties, FShape, FShapeContainer, FShapeProperties, FSlide, FSlideId, FTextBody, FTextParagraph,
};
use log::debug;
/// Get the PowerPoint presentation data of a file inside a task.
pub fn get_ppt_data(session_id: &str, task_id: &str, file_id: &str) -> Result<FPpt, String> {
    debug!("get_ppt_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let task = metadata.get_task(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
    let file = task.get_file(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
    match &file.content {
        OfficeFileContent::Ppt { ppt } => Ok(ppt.clone()),
        _ => Err(format!("File {} is not a PowerPoint presentation", file_id)),
    }
}
/// Replace the entire PowerPoint presentation data of a file.
pub fn save_ppt_data(session_id: &str, task_id: &str, file_id: &str, ppt: FPpt) -> Result<(), String> {
    debug!("save_ppt_data - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.content = OfficeFileContent::ppt(ppt);
        file.update_timestamp();
        Ok(())
    })
}
/// Append a new blank slide at the end of the presentation.
pub fn append_slide(session_id: &str, task_id: &str, file_id: &str) -> Result<(), String> {
    debug!("append_slide - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    let mut ppt = get_ppt_data(session_id, task_id, file_id)?;
    let slide_number = (ppt.slides.len() as u32) + 1;
    let slide = FSlide { shapes: Vec::new(), background: None, transition: None, layout: None, hidden: false, raw_xml: None };
    ppt.slides.push(FSlideId { relationship_id: format!("rId{}", slide_number), slide_number, slide: Some(Box::new(slide)) });
    save_ppt_data(session_id, task_id, file_id, ppt)
}
/// Remove the slide at the given index (0-based).
pub fn remove_slide(session_id: &str, task_id: &str, file_id: &str, index: usize) -> Result<(), String> {
    debug!("remove_slide - START: session_id={}, task_id={}, file_id={}, index={}", session_id, task_id, file_id, index);
    let mut ppt = get_ppt_data(session_id, task_id, file_id)?;
    if index >= ppt.slides.len() {
        return Err(format!("Slide index out of range: {}", index));
    }
    ppt.slides.remove(index);
    // Re-number remaining slides.
    for (i, slide_id) in ppt.slides.iter_mut().enumerate() {
        slide_id.slide_number = (i as u32) + 1;
    }
    save_ppt_data(session_id, task_id, file_id, ppt)
}
/// Add a text box shape to the slide at the given index.
pub fn add_text_box(
    session_id: &str,
    task_id: &str,
    file_id: &str,
    slide_index: usize,
    text: &str,
    x: i64,
    y: i64,
    width: u32,
    height: u32,
) -> Result<(), String> {
    debug!("add_text_box - START: session_id={}, task_id={}, file_id={}, slide_index={}", session_id, task_id, file_id, slide_index);
    let mut ppt = get_ppt_data(session_id, task_id, file_id)?;
    if slide_index >= ppt.slides.len() {
        return Err(format!("Slide index out of range: {}", slide_index));
    }
    let slide_id = &mut ppt.slides[slide_index];
    let slide = slide_id.slide.as_mut().ok_or_else(|| format!("Slide {} has no content", slide_index))?;
    let run = FRun { text: text.to_string(), properties: FRunProperties::default(), raw_xml: None };
    let paragraph = FTextParagraph {
        alignment: None,
        runs: vec![run],
        bullet_char: None,
        indent_level: None,
        line_spacing: None,
        space_before: None,
        space_after: None,
        raw_xml: None,
    };
    let text_body = FTextBody { body_properties: Default::default(), paragraphs: vec![paragraph] };
    let shape = FShapeContainer {
        id: (slide.shapes.len() as u32) + 1,
        name: format!("TextBox {}", slide.shapes.len() + 1),
        properties: FShapeProperties { x, y, width, height, rotation: None, flip_horizontal: false, flip_vertical: false },
        text_body,
    };
    slide.shapes.push(FShape::TextBox(shape));
    save_ppt_data(session_id, task_id, file_id, ppt)
}
/// Set the solid background color of the slide at the given index.
pub fn set_slide_background_color(session_id: &str, task_id: &str, file_id: &str, slide_index: usize, color: &str) -> Result<(), String> {
    debug!("set_slide_background_color - START: session_id={}, task_id={}, file_id={}, slide_index={}", session_id, task_id, file_id, slide_index);
    let mut ppt = get_ppt_data(session_id, task_id, file_id)?;
    if slide_index >= ppt.slides.len() {
        return Err(format!("Slide index out of range: {}", slide_index));
    }
    let slide_id = &mut ppt.slides[slide_index];
    let slide = slide_id.slide.as_mut().ok_or_else(|| format!("Slide {} has no content", slide_index))?;
    slide.background = Some(FBackground { fill_type: Some(FBackgroundType::Solid), color: Some(color.to_string()), raw_xml: None });
    save_ppt_data(session_id, task_id, file_id, ppt)
}
