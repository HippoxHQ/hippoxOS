//! Office service layer: business operations on top of the metadata cache.
use crate::commons::FileUtils;
use crate::subsystem::{
    get_office_session_task_file_metadata_path, get_office_session_task_file_path, get_office_session_task_path, OfficeFileContent, OfficeFileEntry,
    OfficeFileKind, OfficeSessionMetadata, OfficeTask, OFFICE_FILE_CONTENT_CACHE, OFFICE_SESSION_METADATA_CACHE,
};
use log::{debug, error};
/// Create a new task inside the given session. Returns the new task id.
pub fn create_office_task(session_id: &str, title: &str) -> Result<String, String> {
    debug!("create_task - START: session_id={}, title={}", session_id, title);
    let task_id = crate::subsystem::new_uuid();
    let task = OfficeTask::new(&task_id, title);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        metadata.add_task(task);
        Ok(())
    })?;
    log::debug!("create_task - DONE: task_id={}", task_id);
    Ok(task_id)
}
/// Create an empty file of the given kind inside a task. Returns the new file id.
pub fn create_office_empty_file(session_id: &str, task_id: &str, name: &str, kind: OfficeFileKind) -> Result<String, String> {
    log::debug!("create_office_empty_file - START: session_id={}, task_id={}, name={}, kind={:?}", session_id, task_id, name, kind);
    let file_id = crate::subsystem::new_uuid();
    log::debug!("[OfficeService] create_office_empty_file: file_id={}", file_id);
    let content = match kind {
        OfficeFileKind::Word => OfficeFileContent::word(f_word::FWord::default()),
        OfficeFileKind::Pdf => OfficeFileContent::pdf(f_pdf::FPdf::default()),
        OfficeFileKind::Ppt => OfficeFileContent::ppt(f_ppt::FPpt::default()),
        OfficeFileKind::Excel => OfficeFileContent::excel(f_excel::FExcel::default()),
        OfficeFileKind::Md => OfficeFileContent::md(f_md::FMd::default()),
        OfficeFileKind::Tex => OfficeFileContent::tex(f_tex::FTex::default()),
    };
    // Create the file directory first
    let file_dir = get_office_session_task_file_path(session_id, task_id, &file_id);
    FileUtils::ensure_dir(&file_dir).map_err(|e| format!("Failed to create file directory: {:?}", e))?;
    log::debug!("[OfficeService] create_office_empty_file: file_dir={}", file_dir.display());
    // Save file content to file cache (this will also write the original file)
    OFFICE_FILE_CONTENT_CACHE.update(session_id, task_id, &file_id, move |c| {
        *c = content;
        Ok(())
    })?;
    log::debug!("[OfficeService] create_office_empty_file: cache updated");
    // Force immediate sync to ensure original file exists on disk
    OFFICE_FILE_CONTENT_CACHE.force_sync(session_id, task_id, &file_id)?;
    log::debug!("[OfficeService] create_office_empty_file: force_sync done");
    // Add file entry to session metadata
    let file = OfficeFileEntry::new(&file_id, name, kind);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        task.add_file(file);
        Ok(())
    })?;
    log::debug!("[OfficeService] create_office_empty_file: DONE file_id={}", file_id);
    debug!("create_office_empty_file - DONE: file_id={}", file_id);
    Ok(file_id)
}
/// Import a file from disk into a task. The source file is copied into the session task file directory; the metadata stores the copied path and its parent directory.
pub fn import_office_file(session_id: &str, task_id: &str, source_path: &str) -> Result<String, String> {
    debug!("import_file - START: session_id={}, task_id={}, source_path={}", session_id, task_id, source_path);
    let source = std::path::Path::new(source_path);
    if !source.exists() {
        return Err(format!("Source file not found: {}", source_path));
    }
    let file_name = source.file_name().map(|n| n.to_string_lossy().to_string()).ok_or_else(|| format!("Invalid source path: {}", source_path))?;
    let ext = source.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_default();
    let kind = match ext.as_str() {
        "doc" | "docx" => OfficeFileKind::Word,
        "pdf" => OfficeFileKind::Pdf,
        "ppt" | "pptx" => OfficeFileKind::Ppt,
        "xls" | "xlsx" => OfficeFileKind::Excel,
        "md" => OfficeFileKind::Md,
        "tex" => OfficeFileKind::Tex,
        _ => return Err(format!("Unsupported file extension: {}", ext)),
    };
    let file_id = crate::subsystem::new_uuid();
    log::debug!("[OfficeService] import_file: file_id={}", file_id);
    // Copy the file into the session task file directory.
    let file_dir = get_office_session_task_file_path(session_id, task_id, &file_id);
    FileUtils::ensure_dir(&file_dir).map_err(|e| format!("Failed to create file directory: {:?}", e))?;
    let dest_path = file_dir.join(&file_name);
    std::fs::copy(source, &dest_path).map_err(|e| format!("Failed to copy file: {:?}", e))?;
    let dest_str = dest_path.to_string_lossy().to_string();
    let directory_str = dest_path.parent().map(|p| p.to_string_lossy().to_string()).unwrap_or_default();
    // Parse the copied file into the engine-specific model.
    let content = match kind {
        OfficeFileKind::Word => {
            OfficeFileContent::word(f_word::FWord::with_path(&dest_str).map_err(|e| format!("Failed to parse Word file: {:?}", e))?)
        }
        OfficeFileKind::Pdf => OfficeFileContent::pdf(f_pdf::FPdf::with_path(&dest_str).map_err(|e| format!("Failed to parse PDF file: {:?}", e))?),
        OfficeFileKind::Ppt => OfficeFileContent::ppt(f_ppt::FPpt::with_path(&dest_str).map_err(|e| format!("Failed to parse PPT file: {:?}", e))?),
        OfficeFileKind::Excel => {
            OfficeFileContent::excel(f_excel::FExcel::with_path(&dest_str).map_err(|e| format!("Failed to parse Excel file: {:?}", e))?)
        }
        OfficeFileKind::Md => OfficeFileContent::md(f_md::FMd::with_path(&dest_str).map_err(|e| format!("Failed to parse Markdown file: {:?}", e))?),
        OfficeFileKind::Tex => OfficeFileContent::tex(f_tex::FTex::with_path(&dest_str).map_err(|e| format!("Failed to parse TeX file: {:?}", e))?),
    };
    // Save file content to file cache (this will also write the original file)
    OFFICE_FILE_CONTENT_CACHE.update(session_id, task_id, &file_id, move |c| {
        *c = content;
        Ok(())
    })?;
    log::debug!("[OfficeService] import_file: cache updated");
    // Force immediate sync to ensure original file exists on disk
    OFFICE_FILE_CONTENT_CACHE.force_sync(session_id, task_id, &file_id)?;
    log::debug!("[OfficeService] import_file: force_sync done");
    // Add file entry to session metadata
    let mut file = OfficeFileEntry::new(&file_id, &file_name, kind);
    file.path = Some(dest_str);
    file.directory = Some(directory_str);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        task.add_file(file);
        Ok(())
    })?;
    log::debug!("[OfficeService] import_file: DONE file_id={}", file_id);
    debug!("import_file - DONE: file_id={}", file_id);
    Ok(file_id)
}
/// Get the task list of a session (ordered by task_stack, excluding deleted).
pub fn get_office_task_list(session_id: &str) -> Result<Vec<OfficeTask>, String> {
    debug!("get_task_list - START: session_id={}", session_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let mut result = Vec::new();
    for task_id in &metadata.task_stack {
        if let Some(task) = metadata.get_task(task_id) {
            // Only include non-deleted tasks.
            if !task.is_delete {
                result.push(task.clone());
            }
        }
    }
    debug!("get_task_list - DONE: {} tasks", result.len());
    Ok(result)
}
/// Get the file list of a task inside a session (ordered by file_stack, excluding deleted).
pub fn get_office_task_file_list(session_id: &str, task_id: &str) -> Result<Vec<OfficeFileEntry>, String> {
    debug!("get_task_file_list - START: session_id={}, task_id={}", session_id, task_id);
    let metadata: OfficeSessionMetadata = OFFICE_SESSION_METADATA_CACHE.get_clone(session_id)?;
    let task = metadata.get_task(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
    let mut result = Vec::new();
    for file_id in &task.file_stack {
        if let Some(file) = task.get_file(file_id) {
            // Only include non-deleted files.
            if !file.is_delete {
                result.push(file.clone());
            }
        }
    }
    debug!("get_task_file_list - DONE: {} files", result.len());
    Ok(result)
}
/// Logically delete a task inside a session.
pub fn delete_office_task(session_id: &str, task_id: &str) -> Result<(), String> {
    debug!("delete_task - START: session_id={}, task_id={}", session_id, task_id);
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        task.is_delete = true;
        task.update_timestamp();
        Ok(())
    })?;
    debug!("delete_task - DONE: task_id={}", task_id);
    Ok(())
}
/// Logically delete a file inside a task.
pub fn delete_office_file(session_id: &str, task_id: &str, file_id: &str) -> Result<(), String> {
    debug!("delete_file - START: session_id={}, task_id={}, file_id={}", session_id, task_id, file_id);
    // Evict file content from cache
    OFFICE_FILE_CONTENT_CACHE.evict(session_id, task_id, file_id);
    // Mark file as deleted in session metadata
    OFFICE_SESSION_METADATA_CACHE.update(session_id, move |metadata| {
        let task = metadata.get_task_mut(task_id).ok_or_else(|| format!("Task not found: {}", task_id))?;
        let file = task.get_file_mut(file_id).ok_or_else(|| format!("File not found: {}", file_id))?;
        file.is_delete = true;
        file.update_timestamp();
        task.file_stack.retain(|id| id != file_id);
        task.update_timestamp();
        Ok(())
    })?;
    debug!("delete_file - DONE: file_id={}", file_id);
    Ok(())
}
