//! Office file content cache with async persistence.
use super::types::OfficeFileContent;
use crate::commons::FileUtils;
use crate::subsystem::get_office_session_task_file_metadata_path;
use dashmap::DashMap;
use parking_lot::RwLock;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::mpsc;
use tokio::time;
/// Flush interval: batch window for async disk writes.
const FLUSH_INTERVAL_MILLIS: u64 = 100;
/// Cache key for a file content entry.
#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct OfficeFileCacheKey {
    pub session_id: String,
    pub task_id: String,
    pub file_id: String,
}
impl OfficeFileCacheKey {
    pub fn new(session_id: &str, task_id: &str, file_id: &str) -> Self {
        Self { session_id: session_id.to_string(), task_id: task_id.to_string(), file_id: file_id.to_string() }
    }
}
/// Office file content cache entry - holds the in-memory data.
#[derive(Clone)]
pub struct OfficeFileCacheEntry {
    /// The cached file content (memory is the source of truth).
    pub content: Arc<RwLock<OfficeFileContent>>,
}
impl OfficeFileCacheEntry {
    /// Create a new cache entry from file content.
    pub fn new(content: OfficeFileContent) -> Self {
        Self { content: Arc::new(RwLock::new(content)) }
    }
}
/// Office file content persistence request for async disk write.
#[derive(Debug, Clone)]
pub struct OfficeFilePersistenceRequest {
    pub key: OfficeFileCacheKey,
    pub content: OfficeFileContent,
}
/// Office file content cache manager with async persistence.
#[derive(Clone)]
pub struct OfficeFileCacheManager {
    /// In-memory cache: key -> OfficeFileCacheEntry
    cache: Arc<DashMap<OfficeFileCacheKey, OfficeFileCacheEntry>>,
    /// Persistence queue sender
    persistence_tx: mpsc::UnboundedSender<OfficeFilePersistenceRequest>,
}
impl OfficeFileCacheManager {
    /// Create a new file cache manager with background persistence worker.
    pub fn new() -> Self {
        let (tx, mut rx) = mpsc::unbounded_channel::<OfficeFilePersistenceRequest>();
        // Spawn background worker for batched persistence
        tokio::spawn(async move {
            let mut pending_requests: std::collections::HashMap<OfficeFileCacheKey, OfficeFilePersistenceRequest> = std::collections::HashMap::new();
            let mut last_flush = Instant::now();
            let flush_interval = Duration::from_millis(FLUSH_INTERVAL_MILLIS);
            loop {
                tokio::select! {
                    Some(req) = rx.recv() => {
                        // Merge requests for same file (keep latest)
                        pending_requests.insert(req.key.clone(), req);
                    }
                    _ = time::sleep(flush_interval) => {
                        if !pending_requests.is_empty() && last_flush.elapsed() >= flush_interval {
                            let requests: Vec<OfficeFilePersistenceRequest> =
                                pending_requests
                                    .drain()
                                    .map(|(_, req)| req)
                                    .collect();
                            for req in requests {
                                let key = req.key;
                                let content = req.content;
                                tokio::task::spawn_blocking(move || {
                                    log::debug!("[OfficeFileCache] Background flush: file_id={}", key.file_id);
                                    if let Err(e) =
                                        Self::save_file_content_to_disk(&key, &content)
                                    {
                                        log::error!(
                                            "[OfficeFileCache] Failed to persist file {}: {}",
                                            key.file_id,
                                            e
                                        );
                                    } else {
                                        log::debug!(
                                            "[OfficeFileCache] Successfully persisted file {}",
                                            key.file_id
                                        );
                                    }
                                });
                            }
                            last_flush = Instant::now();
                        }
                    }
                }
            }
        });
        Self { cache: Arc::new(DashMap::new()), persistence_tx: tx }
    }
    /// ONLY used for initial load when cache is empty.
    fn load_file_content_from_disk(key: &OfficeFileCacheKey) -> Result<OfficeFileContent, String> {
        let metadata_path = get_office_session_task_file_metadata_path(&key.session_id, &key.task_id, &key.file_id);
        log::debug!("[OfficeFileCache] load_file_content_from_disk: file_id={}, path={}", key.file_id, metadata_path.display());
        if !FileUtils::path_exists(&metadata_path) {
            log::debug!("[OfficeFileCache] Metadata file not found: {}", metadata_path.display());
            return Err(format!("Office file content not found: {}", key.file_id));
        }
        let content = FileUtils::read_file_to_string(&metadata_path).map_err(|e| format!("Failed to read office file content: {:?}", e))?;
        let file_content: OfficeFileContent = serde_json::from_str(&content).map_err(|e| format!("Failed to parse office file content: {:?}", e))?;
        Ok(file_content)
    }
    /// ONLY called by background worker.
    fn save_file_content_to_disk(key: &OfficeFileCacheKey, content: &OfficeFileContent) -> Result<(), String> {
        let metadata_path = get_office_session_task_file_metadata_path(&key.session_id, &key.task_id, &key.file_id);
        log::debug!("[OfficeFileCache] save_file_content_to_disk: file_id={}, path={}", key.file_id, metadata_path.display());
        if let Some(parent) = metadata_path.parent() {
            let _ = FileUtils::ensure_dir(parent);
        }
        let json = serde_json::to_string_pretty(content).map_err(|e| format!("Failed to serialize office file content: {:?}", e))?;
        FileUtils::write_file(&metadata_path, json.as_bytes()).map_err(|e| format!("Failed to save office file content: {:?}", e))?;
        log::debug!("[OfficeFileCache] Metadata saved: {}", metadata_path.display());
        // Also write the original file (docx, pptx, xlsx, etc.) alongside metadata
        if let Err(e) = Self::write_original_file(key, content) {
            log::debug!("[OfficeFileCache] Failed to write original file for {}: {}", key.file_id, e);
        }
        Ok(())
    }
    /// Write the original file (docx, pptx, xlsx, etc.) to disk.
    fn write_original_file(key: &OfficeFileCacheKey, content: &OfficeFileContent) -> Result<(), String> {
        let file_dir = crate::subsystem::get_office_session_task_file_path(&key.session_id, &key.task_id, &key.file_id);
        let _ = FileUtils::ensure_dir(&file_dir);
        match content {
            OfficeFileContent::Word { word } => {
                let bytes = word.to_bytes().map_err(|e| format!("Failed to serialize Word document: {:?}", e))?;
                let file_path = file_dir.join("document.docx");
                FileUtils::write_file(&file_path, &bytes).map_err(|e| format!("Failed to write Word file: {:?}", e))?;
                log::debug!("[OfficeFileCache] Original Word file written: {}", file_path.display());
            }
            OfficeFileContent::Pdf { pdf } => {
                let bytes = pdf.to_bytes().map_err(|e| format!("Failed to serialize PDF document: {:?}", e))?;
                let file_path = file_dir.join("document.pdf");
                FileUtils::write_file(&file_path, &bytes).map_err(|e| format!("Failed to write PDF file: {:?}", e))?;
                log::debug!("[OfficeFileCache] Original PDF file written: {}", file_path.display());
            }
            OfficeFileContent::Ppt { ppt } => {
                let bytes = ppt.to_bytes().map_err(|e| format!("Failed to serialize PPT document: {:?}", e))?;
                let file_path = file_dir.join("document.pptx");
                FileUtils::write_file(&file_path, &bytes).map_err(|e| format!("Failed to write PPT file: {:?}", e))?;
                log::debug!("[OfficeFileCache] Original PPT file written: {}", file_path.display());
            }
            OfficeFileContent::Excel { excel } => {
                let bytes = excel.to_bytes().map_err(|e| format!("Failed to serialize Excel document: {:?}", e))?;
                let file_path = file_dir.join("document.xlsx");
                FileUtils::write_file(&file_path, &bytes).map_err(|e| format!("Failed to write Excel file: {:?}", e))?;
                log::debug!("[OfficeFileCache] Original Excel file written: {}", file_path.display());
            }
            OfficeFileContent::Md { md } => {
                let text = md.to_string().map_err(|e| format!("Failed to serialize Markdown document: {:?}", e))?;
                let file_path = file_dir.join("document.md");
                FileUtils::write_file(&file_path, text.as_bytes()).map_err(|e| format!("Failed to write Markdown file: {:?}", e))?;
                log::debug!("[OfficeFileCache] Original Markdown file written: {}", file_path.display());
            }
            OfficeFileContent::Tex { tex } => {
                let text = tex.to_string().map_err(|e| format!("Failed to serialize TeX document: {:?}", e))?;
                let file_path = file_dir.join("document.tex");
                FileUtils::write_file(&file_path, text.as_bytes()).map_err(|e| format!("Failed to write TeX file: {:?}", e))?;
                log::debug!("[OfficeFileCache] Original TeX file written: {}", file_path.display());
            }
        }
        Ok(())
    }
    /// Ensure file content is loaded into memory.
    fn ensure_loaded(&self, key: &OfficeFileCacheKey) -> Result<Arc<RwLock<OfficeFileContent>>, String> {
        // Check if already in cache
        if let Some(entry) = self.cache.get(key) {
            log::debug!("[OfficeFileCache] ensure_loaded: file_id={} found in cache", key.file_id);
            return Ok(entry.content.clone());
        }
        // Load from disk
        log::debug!("[OfficeFileCache] ensure_loaded: file_id={} not in cache, loading from disk", key.file_id);
        match Self::load_file_content_from_disk(key) {
            Ok(content) => {
                let entry = OfficeFileCacheEntry::new(content);
                let arc = entry.content.clone();
                self.cache.insert(key.clone(), entry);
                log::debug!("[OfficeFileCache] ensure_loaded: file_id={} loaded from disk into cache", key.file_id);
                Ok(arc)
            }
            Err(e) => {
                log::debug!("[OfficeFileCache] ensure_loaded: file_id={} failed to load from disk: {}", key.file_id, e);
                Err(e)
            }
        }
    }
    /// Get file content from memory, loading from disk if needed.
    pub fn get_or_load(&self, session_id: &str, task_id: &str, file_id: &str) -> Result<Arc<RwLock<OfficeFileContent>>, String> {
        let key = OfficeFileCacheKey::new(session_id, task_id, file_id);
        self.ensure_loaded(&key)
    }
    /// Update file content in memory immediately.
    pub fn update<F>(&self, session_id: &str, task_id: &str, file_id: &str, update_fn: F) -> Result<(), String>
    where
        F: FnOnce(&mut OfficeFileContent) -> Result<(), String>,
    {
        let key = OfficeFileCacheKey::new(session_id, task_id, file_id);
        log::debug!("[OfficeFileCache] update: file_id={}", file_id);
        // Try to ensure file content is loaded into memory; if not found on disk, create a new entry
        let arc = match self.ensure_loaded(&key) {
            Ok(arc) => {
                log::debug!("[OfficeFileCache] update: file_id={} loaded existing entry", file_id);
                arc
            }
            Err(_) => {
                log::debug!("[OfficeFileCache] update: file_id={} not found on disk, creating new entry", file_id);
                // Create a default entry and insert into cache
                let default_content = OfficeFileContent::Md { md: f_md::FMd::default() };
                let entry = OfficeFileCacheEntry::new(default_content);
                let arc = entry.content.clone();
                self.cache.insert(key.clone(), entry);
                log::debug!("[OfficeFileCache] update: file_id={} new entry created in cache", file_id);
                arc
            }
        };
        // Update content in memory
        let mut guard = arc.write();
        update_fn(&mut guard)?;
        let content_clone = guard.clone();
        drop(guard);
        log::debug!("[OfficeFileCache] update: file_id={} memory updated", file_id);
        // Queue async persistence (non-blocking)
        let req = OfficeFilePersistenceRequest { key: key.clone(), content: content_clone };
        if let Err(e) = self.persistence_tx.send(req) {
            log::debug!("[OfficeFileCache] Failed to enqueue persistence for file {}: {}", file_id, e);
        } else {
            log::debug!("[OfficeFileCache] update: file_id={} persistence enqueued", file_id);
        }
        Ok(())
    }
    /// Get file content as a clone (read-only) from memory.
    pub fn get_clone(&self, session_id: &str, task_id: &str, file_id: &str) -> Result<OfficeFileContent, String> {
        let arc = self.get_or_load(session_id, task_id, file_id)?;
        let guard = arc.read();
        Ok(guard.clone())
    }
    /// Check if file content is loaded in memory.
    pub fn is_loaded(&self, session_id: &str, task_id: &str, file_id: &str) -> bool {
        let key = OfficeFileCacheKey::new(session_id, task_id, file_id);
        self.cache.contains_key(&key)
    }
    /// Force immediate persistence to disk (blocking).
    pub fn force_sync(&self, session_id: &str, task_id: &str, file_id: &str) -> Result<(), String> {
        let key = OfficeFileCacheKey::new(session_id, task_id, file_id);
        log::debug!("[OfficeFileCache] force_sync: file_id={}", file_id);
        // Ensure file content is loaded
        let arc = self.ensure_loaded(&key)?;
        let guard = arc.read();
        let content = guard.clone();
        drop(guard);
        Self::save_file_content_to_disk(&key, &content)?;
        log::debug!("[OfficeFileCache] force_sync: file_id={} synced", file_id);
        Ok(())
    }
    /// Remove file content from cache (for file delete).
    pub fn evict(&self, session_id: &str, task_id: &str, file_id: &str) {
        let key = OfficeFileCacheKey::new(session_id, task_id, file_id);
        self.cache.remove(&key);
        log::debug!("[OfficeFileCache] evict: file_id={}", file_id);
    }
    /// Invalidate cache entry (force reload on next access).
    pub fn invalidate(&self, session_id: &str, task_id: &str, file_id: &str) {
        let key = OfficeFileCacheKey::new(session_id, task_id, file_id);
        self.cache.remove(&key);
        log::debug!("[OfficeFileCache] invalidate: file_id={}", file_id);
    }
    /// Get cache statistics.
    pub fn stats(&self) -> OfficeFileCacheStats {
        let entries = self.cache.len();
        OfficeFileCacheStats { entries }
    }
}
/// Office file content cache statistics.
#[derive(Debug, Clone, Copy)]
pub struct OfficeFileCacheStats {
    pub entries: usize,
}
/// Global file cache instance.
use lazy_static::lazy_static;
lazy_static! {
    pub static ref OFFICE_FILE_CONTENT_CACHE: OfficeFileCacheManager = OfficeFileCacheManager::new();
}
