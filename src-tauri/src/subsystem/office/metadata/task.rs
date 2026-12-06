//! Office task module: a unit of LLM work that groups multiple files.
use super::types::OfficeFileEntry;
use chrono::Local;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
/// task_id -> task (core map required by the product spec)
pub type OfficeTaskMap = HashMap<String, OfficeTask>;
/// One office task: a unit of LLM work that groups multiple files.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OfficeTask {
    pub id: String,
    /// Human-readable title (user-provided or LLM-generated).
    pub title: String,
    /// Ordered file ids belonging to this task.
    #[serde(default)]
    pub file_stack: Vec<String>,
    /// The actual files keyed by file id.
    #[serde(default)]
    pub files: super::types::OfficeFileMap,
    /// Logical delete flag.
    #[serde(default)]
    pub is_delete: bool,
    pub created_at: String,
    pub updated_at: String,
}
impl OfficeTask {
    pub fn new(id: &str, title: &str) -> Self {
        let now = Local::now().to_rfc3339();
        Self {
            id: id.to_string(),
            title: title.to_string(),
            file_stack: Vec::new(),
            files: HashMap::new(),
            is_delete: false,
            created_at: now.clone(),
            updated_at: now,
        }
    }
    pub fn update_timestamp(&mut self) {
        self.updated_at = Local::now().to_rfc3339();
    }
    /// Add a file to the task. Returns false if the file id already exists.
    pub fn add_file(&mut self, file: OfficeFileEntry) -> bool {
        if self.files.contains_key(&file.id) {
            return false;
        }
        self.file_stack.push(file.id.clone());
        self.files.insert(file.id.clone(), file);
        self.update_timestamp();
        true
    }
    /// Remove a file from the task.
    pub fn remove_file(&mut self, file_id: &str) -> Option<OfficeFileEntry> {
        self.file_stack.retain(|id| id != file_id);
        let removed = self.files.remove(file_id);
        if removed.is_some() {
            self.update_timestamp();
        }
        removed
    }
    pub fn get_file(&self, file_id: &str) -> Option<&OfficeFileEntry> {
        self.files.get(file_id)
    }
    pub fn get_file_mut(&mut self, file_id: &str) -> Option<&mut OfficeFileEntry> {
        self.files.get_mut(file_id)
    }
}
