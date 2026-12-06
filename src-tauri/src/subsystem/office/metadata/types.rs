//! Office session metadata type definitions.
use crate::subsystem::{OfficeTask, OfficeTaskMap};
use chrono::Local;
use f_excel::FExcel;
use f_md::FMd;
use f_pdf::FPdf;
use f_ppt::FPpt;
use f_tex::FTex;
use f_word::FWord;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
/// File kind discriminator persisted alongside each file entry.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum OfficeFileKind {
    Word,
    Pdf,
    Ppt,
    Excel,
    Md,
    Tex,
}
/// Enum wrapper that keeps all six engine types under one roof.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum OfficeFileContent {
    Word { word: FWord },
    Pdf { pdf: FPdf },
    Ppt { ppt: FPpt },
    Excel { excel: FExcel },
    Md { md: FMd },
    Tex { tex: FTex },
}
/// Convenience constructors matching each engine type.
impl OfficeFileContent {
    pub fn word(word: FWord) -> Self {
        OfficeFileContent::Word { word }
    }
    pub fn pdf(pdf: FPdf) -> Self {
        OfficeFileContent::Pdf { pdf }
    }
    pub fn ppt(ppt: FPpt) -> Self {
        OfficeFileContent::Ppt { ppt }
    }
    pub fn excel(excel: FExcel) -> Self {
        OfficeFileContent::Excel { excel }
    }
    pub fn md(md: FMd) -> Self {
        OfficeFileContent::Md { md }
    }
    pub fn tex(tex: FTex) -> Self {
        OfficeFileContent::Tex { tex }
    }
}
/// A single file inside an office task.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OfficeFileEntry {
    pub id: String,
    pub name: String,
    pub kind: OfficeFileKind,
    /// Absolute path of the source file on disk, if it exists.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub path: Option<String>,
    /// Directory that contains this file (parent folder of `path`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub directory: Option<String>,
    /// Engine-specific parsed document. Only one variant is populated.
    #[serde(flatten)]
    pub content: OfficeFileContent,
    /// Logical delete flag.
    #[serde(default)]
    pub is_delete: bool,
    pub created_at: String,
    pub updated_at: String,
}
impl OfficeFileEntry {
    pub fn new(id: &str, name: &str, kind: OfficeFileKind, content: OfficeFileContent) -> Self {
        let now = Local::now().to_rfc3339();
        Self {
            id: id.to_string(),
            name: name.to_string(),
            kind,
            path: None,
            directory: None,
            content,
            is_delete: false,
            created_at: now.clone(),
            updated_at: now,
        }
    }
    pub fn update_timestamp(&mut self) {
        self.updated_at = Local::now().to_rfc3339();
    }
}
/// file_id -> file entry
pub type OfficeFileMap = HashMap<String, OfficeFileEntry>;
/// Root metadata of an office session project.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OfficeSessionMetadata {
    pub session_id: String,
    pub title: String,
    pub description: String,
    pub created_at: String,
    pub updated_at: String,
    /// Core map: task_id -> task (each task holds file_id -> file entry).
    #[serde(default)]
    pub tasks: OfficeTaskMap,
    /// Display order of task ids.
    #[serde(default)]
    pub task_stack: Vec<String>,
}
impl OfficeSessionMetadata {
    pub fn new(session_id: &str, title: &str, description: &str) -> Self {
        let now = Local::now().to_rfc3339();
        Self {
            session_id: session_id.to_string(),
            title: title.to_string(),
            description: description.to_string(),
            created_at: now.clone(),
            updated_at: now,
            tasks: HashMap::new(),
            task_stack: Vec::new(),
        }
    }
    pub fn update_timestamp(&mut self) {
        self.updated_at = Local::now().to_rfc3339();
    }
    pub fn add_task(&mut self, task: OfficeTask) -> bool {
        if self.tasks.contains_key(&task.id) {
            return false;
        }
        self.task_stack.push(task.id.clone());
        self.tasks.insert(task.id.clone(), task);
        self.update_timestamp();
        true
    }
    pub fn remove_task(&mut self, task_id: &str) -> Option<OfficeTask> {
        self.task_stack.retain(|id| id != task_id);
        let removed = self.tasks.remove(task_id);
        if removed.is_some() {
            self.update_timestamp();
        }
        removed
    }
    pub fn get_task(&self, task_id: &str) -> Option<&OfficeTask> {
        self.tasks.get(task_id).filter(|t| !t.is_delete)
    }
    pub fn get_task_mut(&mut self, task_id: &str) -> Option<&mut OfficeTask> {
        self.tasks.get_mut(task_id).filter(|t| !t.is_delete)
    }
}