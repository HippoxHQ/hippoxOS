import React, { useState, useRef, useEffect, useMemo } from "react";
import banner from "../../assets/banner.svg";
import { open as dialogOpen } from "@tauri-apps/plugin-dialog";
import { FolderIcon, ChevronRightIcon, FileIcon, FolderOpenIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { APP_WINDOW_EVENTS } from "../../App/AppWindowEventManager";
import { workflowCommands } from "../../command/workflow";
import { WorkspaceInstance, workspaceCommands } from "../../command/workspace";
import ArtText from "../../components/arts/ArtText";
import FileUploader from "../../components/FileUploader";
import { showToast, ToastType } from "../../components/Toast";
import { UploadFile } from "../../core/types";
import { AttachmentIcon, TextFileIcon } from "../../icons";
import { zhDefaultPrompts, enDefaultPrompts } from "../../types/DefaultPrompt";
import { welcomepageStyles } from "./welcomepage.style";
import { SubSytemSwitch } from "../../config";
// Inject welcome page styles into the document
if (typeof document !== "undefined") {
  const styleId = "welcomepage-styles";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = welcomepageStyles;
    document.head.appendChild(style);
  }
}
interface WelcomePageProps {
  onSendMessage: (message: string, files?: UploadFile[], workflowMode?: string) => void;
  t: (key: string) => string;
  onDragOverInputChange?: (isDragging: boolean) => void;
  workflowMode?: string;
  onWorkflowModeChange?: (mode: string) => void;
  onNavigateTo?: (page: string) => void;
  onNavigateToVideoEditor?: (filePath: string, fileType: "file" | "download") => void;
}
const isMediaFile = (file: UploadFile): boolean => {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const videoExts = ["mp4", "mov", "mkv", "avi", "webm", "flv", "wmv", "m4v"];
  const audioExts = ["mp3", "wav", "flac", "aac", "ogg", "m4a", "wma", "opus"];
  const imageExts = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg", "tiff", "ico"];
  return videoExts.includes(ext) || audioExts.includes(ext) || imageExts.includes(ext);
};
const isTextFile = (file: UploadFile): boolean => {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const textExts = ["txt", "md", "json", "xml", "csv", "log", "ini", "cfg", "conf", "yaml", "yml", "toml"];
  const skillExts = ["skill", "py", "js", "ts", "rs", "go", "rs", "c", "cpp", "h", "hpp"];
  return textExts.includes(ext) || skillExts.includes(ext);
};
const createUploadFileFromFile = (file: File, path?: string): UploadFile => {
  return {
    id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: file.name,
    size: file.size,
    type: file.type,
    file: file,
    path: path || file.name,
    status: "uploading" as const,
  } as UploadFile;
};
/** Number of domain cards displayed per page (2 rows x 3 columns = 6 cards) */
const DOMAIN_CARDS_PER_PAGE = 6;
/** Auto page turning interval in milliseconds (2 seconds) */
const DOMAIN_AUTO_PLAY_INTERVAL_MS = 2000;
const WelcomePage: React.FC<WelcomePageProps> = ({ onSendMessage, t, onDragOverInputChange, workflowMode: externalWorkflowMode, onWorkflowModeChange, onNavigateTo, onNavigateToVideoEditor }) => {
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [showDirectoryMenu, setShowDirectoryMenu] = useState(false);
  const [showWorkflowMenu, setShowWorkflowMenu] = useState(false);
  const [workspaces, setWorkspaces] = useState<WorkspaceInstance[]>([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>("");
  const [workflowModes, setWorkflowModes] = useState<string[]>([]);
  const [selectedWorkflowMode, setSelectedWorkflowMode] = useState<string>(externalWorkflowMode || "ReAct");
  const attachmentBtnRef = useRef<HTMLDivElement>(null);
  const attachmentMenuRef = useRef<HTMLDivElement>(null);
  const directoryBtnRef = useRef<HTMLDivElement>(null);
  const directoryMenuRef = useRef<HTMLDivElement>(null);
  const workflowBtnRef = useRef<HTMLDivElement>(null);
  const workflowMenuRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadFile[]>([]);
  const [currentPrompts, setCurrentPrompts] = useState<string[]>([]);
  const [language, setLanguage] = useState<"zh" | "en">(t("i18n") === "zh" ? "zh" : "en");
  const isZh = t("i18n") === "zh";
  const [workflowDisplayNames, setWorkflowDisplayNames] = useState<Map<string, string>>(new Map());
  /** Current page index for the paginated domain cards (only used when more than 6 cards) */
  const [domainPage, setDomainPage] = useState(0);
  /** Whether the domain cards auto-play (auto page turning) is enabled */
  const [autoPlayEnabled] = useState(true);
  /** Whether the mouse is currently hovering over the domain cards wrapper (pauses auto-play) */
  const [isDomainHovered, setIsDomainHovered] = useState(false);
  /**
   * Theme-aware art text colors.
   */
  const getThemeArtColors = (): { textColor: string; lightColor: string } => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return { textColor: "#f5f7fa", lightColor: "#818cf8" };
    }
    const theme = document.documentElement.getAttribute("data-theme") || "";
    const styles = getComputedStyle(document.documentElement);
    // Light theme: dark text with a white flowing highlight.
    if (theme === "light") {
      const primary = styles.getPropertyValue("--text-primary").trim() || "#0b1220";
      return { textColor: primary, lightColor: "#ffffff" };
    }
    // Dark / pure-black modes: white text + a subtle background-matched shimmer.
    if (theme === "dark" || theme === "black") {
      const bg = styles.getPropertyValue("--bg-primary").trim();
      // Blend the background with a touch of white so the sweep reads as a soft shimmer,
      // not a hard black block.
      const light = theme === "black" ? "#1a1a1a" : "#2a2a2a";
      return { textColor: "#ffffff", lightColor: bg ? light : light };
    }
    // Other themes: text follows --text-primary, flowing light follows --accent-color.
    const primary = styles.getPropertyValue("--text-primary").trim() || "#f5f7fa";
    const accent = styles.getPropertyValue("--accent-color").trim() || "#818cf8";
    return { textColor: primary, lightColor: accent };
  };
  const [artColors, setArtColors] = useState<{ textColor: string; lightColor: string }>(getThemeArtColors);
  /**
   * Keep art text colors in sync with theme changes.
   */
  useEffect(() => {
    const refreshArtColors = () => setArtColors(getThemeArtColors());
    refreshArtColors();
    const observer = new MutationObserver(refreshArtColors);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
    window.addEventListener("theme-changed", refreshArtColors as EventListener);
    return () => {
      observer.disconnect();
      window.removeEventListener("theme-changed", refreshArtColors as EventListener);
    };
  }, []);
  const allDomains: {
    id: "general" | "code" | "map" | "chart" | "video" | "audio" | "sandbox" | "blockchain" | "imageEditor" | "pixelEditor" | "infiniteCanvas" | "office" | "databaseClient" | "dockerClient" | "apiClient";
    label: string;
    labelEn: string;
    description: string;
    descriptionEn: string;
    bgEmoji: string;
    pageId: string;
    subsystem: string;
    enabled: boolean;
  }[] = [
    {
      id: "general",
      label: "通用对话",
      labelEn: "General Chat",
      description: "日常问答 · 任务执行 · 知识检索",
      descriptionEn: "Daily Q&A · Task Execution · Knowledge Retrieval",
      bgEmoji: "💬",
      pageId: "generalChat",
      subsystem: "general",
      enabled: SubSytemSwitch.generalChat,
    },
    {
      id: "video",
      label: "视频剪辑",
      labelEn: "Video Editor",
      description: "剪辑 · 特效 · 导出 · 多轨道编辑",
      descriptionEn: "Edit · Effects · Export · Multi-track Editing",
      bgEmoji: "🎬",
      pageId: "videoEditor",
      subsystem: "video",
      enabled: SubSytemSwitch.videoEditor,
    },
    {
      id: "audio",
      label: "音频编辑",
      labelEn: "Audio Editor",
      description: "剪辑 · 混音 · 音效 · 多轨道编辑",
      descriptionEn: "Edit · Mixing · Effects · Multi-track Editing",
      bgEmoji: "🎧",
      pageId: "audioEditor",
      subsystem: "audioEditor",
      enabled: (SubSytemSwitch as any).audioEditor ?? SubSytemSwitch.videoEditor,
    },
    {
      id: "imageEditor",
      label: "图片编辑",
      labelEn: "Image Editor",
      description: "图层编辑 · 滤镜 · 批处理",
      descriptionEn: "Layer Editing · Filters · Batch Processing",
      bgEmoji: "🖼️",
      pageId: "imageEditor",
      subsystem: "imageEditor",
      enabled: SubSytemSwitch.imageEditor,
    },
    {
      id: "infiniteCanvas",
      label: "无限画布",
      labelEn: "Infinite Canvas",
      description: "剧本拆分 · 分镜编排 · 镜头生成",
      descriptionEn: "Script Breakdown · Shot Planning · Shot Generation",
      bgEmoji: "🎞️",
      pageId: "infiniteCanvas",
      subsystem: "infiniteCanvas",
      enabled: SubSytemSwitch.infiniteCanvas,
    },
    {
      id: "office",
      label: "办公",
      labelEn: "Office",
      description: "任务管理 · 文档协作 · 日程安排",
      descriptionEn: "Task Management · Document Collaboration · Scheduling",
      bgEmoji: "📋",
      pageId: "office",
      subsystem: "office",
      enabled: SubSytemSwitch.office,
    },
    {
      id: "pixelEditor",
      label: "像素编辑",
      labelEn: "Pixel Editor",
      description: "像素绘制 · 精灵图 · 动画帧",
      descriptionEn: "Pixel Drawing · Sprite · Animation Frames",
      bgEmoji: "🎨",
      pageId: "pixelEditor",
      subsystem: "pixelEditor",
      enabled: SubSytemSwitch.pixelEditor,
    },
    {
      id: "chart",
      label: "金融分析",
      labelEn: "Finance Analysis",
      description: "K线分析 · 技术指标 · 市场研判",
      descriptionEn: "Candlestick · Technical Indicators · Market Analysis",
      bgEmoji: "📊",
      pageId: "chartChat",
      subsystem: "chart",
      enabled: SubSytemSwitch.chartChat,
    },
    {
      id: "map",
      label: "地理分析",
      labelEn: "Map Analysis",
      description: "位置标注 · 空间数据 · 路线规划",
      descriptionEn: "Location Tagging · Spatial Data · Route Planning",
      bgEmoji: "🗺️",
      pageId: "mapChat",
      subsystem: "map",
      enabled: SubSytemSwitch.mapChat,
    },
    {
      id: "code",
      label: "代码编辑",
      labelEn: "Code Editor",
      description: "编写 · 审查 · 重构 · 自动补全",
      descriptionEn: "Write · Review · Refactor · Auto-complete",
      bgEmoji: "💻",
      pageId: "codeEditorChat",
      subsystem: "codeeditor",
      enabled: SubSytemSwitch.codeEditorChat,
    },
    {
      id: "sandbox",
      label: "3D沙盒",
      labelEn: "3D Sandbox",
      description: "三维建模 · 场景构建 · 实时渲染",
      descriptionEn: "3D Modeling · Scene Building · Real-time Rendering",
      bgEmoji: "🧊",
      pageId: "sandbox3d",
      subsystem: "sandbox3d",
      enabled: SubSytemSwitch.sandbox3d,
    },
    {
      id: "blockchain",
      label: "区块链",
      labelEn: "Blockchain",
      description: "链上交互 · 智能合约 · 交易追踪",
      descriptionEn: "On-chain Interaction · Smart Contracts · Transaction Tracking",
      bgEmoji: "⛓️",
      pageId: "blockchain",
      subsystem: "blockchain",
      enabled: SubSytemSwitch.blockchain,
    },
    {
      id: "databaseClient",
      label: "数据库客户端",
      labelEn: "Database Client",
      description: "连接 · 查询 · 数据管理",
      descriptionEn: "Connect · Query · Data Management",
      bgEmoji: "🗄️",
      pageId: "databaseClient",
      subsystem: "databaseClient",
      enabled: SubSytemSwitch.databaseClient,
    },
    {
      id: "dockerClient",
      label: "Docker 客户端",
      labelEn: "Docker Client",
      description: "容器管理 · 镜像 · 编排",
      descriptionEn: "Container Management · Images · Orchestration",
      bgEmoji: "🐳",
      pageId: "dockerClient",
      subsystem: "dockerClient",
      enabled: SubSytemSwitch.dockerClient,
    },
    {
      id: "apiClient",
      label: "API 客户端",
      labelEn: "API Client",
      description: "请求调试 · 接口测试 · 环境管理",
      descriptionEn: "Request Debugging · API Testing · Environment Management",
      bgEmoji: "🔌",
      pageId: "apiClient",
      subsystem: "apiClient",
      enabled: SubSytemSwitch.apiClient,
    },
  ];
  /**
   * Filtered list of domain cards based on SubSytemSwitch flags.
   */
  const domains = allDomains.filter((domain) => domain.enabled);
  /**
   * Total number of pages needed to display all enabled domain cards.
   */
  const totalDomainPages = Math.ceil(domains.length / DOMAIN_CARDS_PER_PAGE);
  /**
   * Whether pagination should be enabled. Only enabled when more than 6 cards exist.
   */
  const isDomainPaginationEnabled = domains.length > DOMAIN_CARDS_PER_PAGE;
  /**
   * Slice of domain cards to render for the current page.
   */
  const visibleDomains = useMemo(() => {
    if (!isDomainPaginationEnabled) return domains;
    const start = domainPage * DOMAIN_CARDS_PER_PAGE;
    return domains.slice(start, start + DOMAIN_CARDS_PER_PAGE);
  }, [domains, domainPage, isDomainPaginationEnabled]);
  /**
   * Clamp the current page index whenever the number of pages changes
   * (e.g. when subsystems are toggled via SubSytemSwitch).
   */
  useEffect(() => {
    if (domainPage > totalDomainPages - 1) {
      setDomainPage(Math.max(0, totalDomainPages - 1));
    }
  }, [totalDomainPages, domainPage]);
  /**
   * Auto page turning for domain cards.
   */
  useEffect(() => {
    if (!isDomainPaginationEnabled || !autoPlayEnabled || totalDomainPages <= 1) {
      return;
    }
    if (isDomainHovered) {
      return;
    }
    const intervalId = setInterval(() => {
      setDomainPage((prev) => (prev + 1) % totalDomainPages);
    }, DOMAIN_AUTO_PLAY_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isDomainPaginationEnabled, autoPlayEnabled, totalDomainPages, isDomainHovered, domainPage]);
  /**
   * Go to the previous page of domain cards.
   */
  const handleDomainPrevPage = () => {
    setDomainPage((prev) => Math.max(0, prev - 1));
  };
  /**
   * Go to the next page of domain cards.
   */
  const handleDomainNextPage = () => {
    setDomainPage((prev) => Math.min(totalDomainPages - 1, prev + 1));
  };
  /**
   * Handle navigation to a page with APP_WINDOW_EVENTS
   * This ensures sidebar icon is highlighted and proper event is dispatched.
   */
  const handleNavigate = (pageId: string, subsystem: string) => {
    window.dispatchEvent(
      new CustomEvent(APP_WINDOW_EVENTS.SESSION_SELECTED, {
        detail: {
          sessionId: "",
          title: "",
          subsystem: subsystem,
        },
      }),
    );
    // Also dispatch navigate event if callback provided
    if (onNavigateTo) {
      onNavigateTo(pageId);
    } else {
      window.dispatchEvent(
        new CustomEvent("navigate-to", {
          detail: { page: pageId },
        }),
      );
    }
  };
  /**
   * Load workflow display names from backend
   * These are used to show user-friendly names in the workflow dropdown
   */
  const loadWorkflowDisplayNames = async () => {
    try {
      const lang = localStorage.getItem("hippox-language") || "en";
      const modes = await workflowCommands.getWorkflowModeNames();
      const displayNames = new Map<string, string>();
      for (const mode of modes) {
        const displayName = await workflowCommands.workflowModeDisplayNameByLang(mode, lang);
        displayNames.set(mode, displayName);
      }
      setWorkflowDisplayNames(displayNames);
    } catch (error) {
      console.error("Failed to load workflow display names:", error);
    }
  };
  useEffect(() => {
    if (externalWorkflowMode) {
      setSelectedWorkflowMode(externalWorkflowMode);
    }
  }, [externalWorkflowMode]);
  /**
   * Get random prompts from the default prompts list
   * These are displayed as example chips on the welcome page
   */
  const getRandomPrompts = (count: number = 20): string[] => {
    const prompts = isZh ? zhDefaultPrompts : enDefaultPrompts;
    const shuffled = [...prompts];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  };
  const refreshPrompts = () => {
    setCurrentPrompts(getRandomPrompts(20));
  };
  // Refresh prompts every 5 seconds for dynamic examples
  useEffect(() => {
    refreshPrompts();
    const interval = setInterval(refreshPrompts, 5000);
    return () => clearInterval(interval);
  }, [language]);
  /**
   * Load workflow modes from backend
   */
  const loadWorkflowModes = async () => {
    try {
      const modes = await workflowCommands.getWorkflowModeNames();
      setWorkflowModes(modes);
      if (modes.length > 0 && !selectedWorkflowMode) {
        setSelectedWorkflowMode(modes[0]);
      }
    } catch (error) {
      console.error("Failed to load workflow modes:", error);
    }
  };
  /**
   * Load workspaces from backend with retry logic
   */
  const loadWorkspaces = async (retryCount: number = 0): Promise<void> => {
    try {
      const config = await workspaceCommands.getWorkspaceConfig();
      if (config.instances.length === 0 && retryCount < 5) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        return loadWorkspaces(retryCount + 1);
      }
      setWorkspaces(config.instances);
      if (config.default_instance_id) {
        setSelectedWorkspaceId(config.default_instance_id);
      } else if (config.instances.length > 0) {
        setSelectedWorkspaceId(config.instances[0].id);
      }
    } catch (error) {
      showToast(ToastType.ERROR, "Failed to load workspaces: " + error);
    }
  };
  /**
   * Focus the textarea when container is clicked
   */
  const handleContainerClick = (e: React.MouseEvent) => {
    textareaRef.current?.focus();
  };
  /**
   * Handle workspace selection from dropdown
   */
  const handleSelectWorkspace = async (workspaceId: string) => {
    const workspace = workspaces.find((w) => w.id === workspaceId);
    if (!workspace) return;
    try {
      await workspaceCommands.setDefaultWorkspace(workspaceId);
      setSelectedWorkspaceId(workspaceId);
      setShowDirectoryMenu(false);
      await loadWorkspaces();
      showToast(ToastType.SUCCESS, t("workspace.defaultSuccess"));
    } catch (error) {
      showToast(ToastType.ERROR, t("workspace.defaultFailed"));
    }
  };
  /**
   * Handle workflow mode change from dropdown
   */
  const handleWorkflowModeChange = (mode: string) => {
    setSelectedWorkflowMode(mode);
    setShowWorkflowMenu(false);
    if (onWorkflowModeChange) {
      onWorkflowModeChange(mode);
    }
  };
  /**
   * Get the name of the selected workspace for display
   */
  const getSelectedWorkspaceName = (): string => {
    const workspace = workspaces.find((w) => w.id === selectedWorkspaceId);
    if (!workspace) return t("chat.selectWorkspace") || "Workspace";
    const path = workspace.workspace_path;
    const normalizedPath = path.replace(/\\/g, "/");
    const parts = normalizedPath.split("/");
    return parts[parts.length - 1] || workspace.name;
  };
  /**
   * Listen for language change events
   */
  useEffect(() => {
    const handleLanguageChange = (event: CustomEvent) => {
      const newLang = event.detail.language === "zh" ? "zh" : "en";
      setLanguage(newLang);
      loadWorkflowDisplayNames();
    };
    window.addEventListener("language-changed", handleLanguageChange as EventListener);
    return () => window.removeEventListener("language-changed", handleLanguageChange as EventListener);
  }, []);
  // Initialize data on component mount
  useEffect(() => {
    loadWorkspaces();
    loadWorkflowModes();
    loadWorkflowDisplayNames();
  }, []);
  /**
   * Handle click outside to close dropdown menus
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (attachmentMenuRef.current && !attachmentMenuRef.current.contains(event.target as Node) && attachmentBtnRef.current && !attachmentBtnRef.current.contains(event.target as Node)) {
        setShowAttachmentMenu(false);
      }
      if (directoryMenuRef.current && !directoryMenuRef.current.contains(event.target as Node) && directoryBtnRef.current && !directoryBtnRef.current.contains(event.target as Node)) {
        setShowDirectoryMenu(false);
      }
      if (workflowMenuRef.current && !workflowMenuRef.current.contains(event.target as Node) && workflowBtnRef.current && !workflowBtnRef.current.contains(event.target as Node)) {
        setShowWorkflowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  /**
   * Handle file addition from FileUploader component.
   */
  const handleFilesAdd = (files: UploadFile[]) => {
    const mediaFiles = files.filter((f) => isMediaFile(f));
    if (mediaFiles.length > 0 && onNavigateToVideoEditor) {
      const firstMediaFile = mediaFiles[0];
      const filePath = firstMediaFile.path;
      if (!filePath) {
        const isZh = language === "zh";
        showToast(ToastType.WARNING, isZh ? "无法获取文件完整路径" : "Cannot get full file path");
        return;
      }
      setShowAttachmentMenu(false);
      onNavigateToVideoEditor(filePath, "file");
      return;
    }
    const textFiles = files.filter((f) => !isMediaFile(f));
    if (textFiles.length === 0) return;
    setUploadedFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}_${f.size}`));
      const newUniqueFiles = textFiles.filter((f) => !existingKeys.has(`${f.name}_${f.size}`));
      return [...prev, ...newUniqueFiles];
    });
  };
  /**
   * Remove a file from the uploaded files list
   */
  const handleFileRemove = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };
  /**
   * Handle form submission.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inputValue.trim() || uploadedFiles.length > 0) {
      const message = inputValue.trim();
      const currentFiles = [...uploadedFiles];
      onSendMessage(message, currentFiles, selectedWorkflowMode);
      setInputValue("");
      setUploadedFiles([]);
    }
  };
  /**
   * Handle example prompt click - send the prompt as a message
   */
  const handleExampleClick = (prompt: string) => {
    onSendMessage(prompt, [], selectedWorkflowMode);
  };
  /**
   * Handle attachment menu item clicks.
   */
  const handleAttachment = async (type: string) => {
    setShowAttachmentMenu(false);
    const isZh = language === "zh";
    let filters: { name: string; extensions: string[] }[] = [];
    let title = "";
    if (type === "audio") {
      title = isZh ? "选择音频文件" : "Select Audio File";
      filters = [
        { name: isZh ? "音频文件" : "Audio Files", extensions: ["mp3", "wav", "flac", "aac", "ogg", "m4a", "wma", "opus"] },
        { name: isZh ? "所有文件" : "All Files", extensions: ["*"] },
      ];
    } else if (type === "text") {
      title = isZh ? "选择文本文件" : "Select Text File";
      filters = [
        { name: isZh ? "文本文件" : "Text Files", extensions: ["txt", "md", "json", "xml", "csv", "log", "ini", "cfg", "conf", "yaml", "yml", "toml"] },
        { name: isZh ? "所有文件" : "All Files", extensions: ["*"] },
      ];
    } else if (type === "image") {
      title = isZh ? "选择图片文件" : "Select Image File";
      filters = [
        { name: isZh ? "图片文件" : "Image Files", extensions: ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg", "tiff", "ico"] },
        { name: isZh ? "所有文件" : "All Files", extensions: ["*"] },
      ];
    } else if (type === "video") {
      title = isZh ? "选择视频文件" : "Select Video File";
      filters = [
        { name: isZh ? "视频文件" : "Video Files", extensions: ["mp4", "mov", "mkv", "avi", "webm", "flv", "wmv", "m4v"] },
        { name: isZh ? "所有文件" : "All Files", extensions: ["*"] },
      ];
    } else if (type === "skill") {
      title = isZh ? "选择技能文件" : "Select Skill File";
      filters = [
        { name: isZh ? "技能文件" : "Skill Files", extensions: ["skill", "py", "js", "ts", "rs", "go", "c", "cpp", "h", "hpp"] },
        { name: isZh ? "所有文件" : "All Files", extensions: ["*"] },
      ];
    } else {
      showToast(ToastType.INFO, t("common.comingSoon") || "TODO");
      return;
    }
    try {
      const selected = await dialogOpen({
        directory: false,
        multiple: false,
        title: title,
        filters: filters,
      });
      if (selected && typeof selected === "string") {
        const filePath = selected;
        const fileName = filePath.split(/[\\/]/).pop() || "unknown";
        if (type === "audio" || type === "image" || type === "video") {
          if (onNavigateToVideoEditor) {
            onNavigateToVideoEditor(filePath, "file");
            showToast(ToastType.INFO, isZh ? `正在打开视频编辑器: ${fileName}` : `Opening video editor: ${fileName}`);
          }
        } else {
          const uploadFile: UploadFile = {
            id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: fileName,
            size: 0,
            type: "text/plain",
            file: new File([""], fileName, { type: "text/plain" }),
            path: filePath,
            status: "uploading",
          };
          setUploadedFiles((prev) => [...prev, uploadFile]);
          showToast(ToastType.SUCCESS, isZh ? `已添加: ${fileName}` : `Added: ${fileName}`);
        }
      }
    } catch (error) {
      console.error("File selection error:", error);
    }
  };
  return (
    <div className="welcome-page">
      <div className="welcome-container">
        {/* Logo Section */}
        <div className="welcome-logo">
          <img src={banner} alt="HippoxOS Banner" />
        </div>
        {/* Title Section - light: dark text + white flow; dark/black: white text + shimmer; other: global theme */}
        <ArtText text={"HippoxOS"} fontSize={52} fontWeight="300" letterSpacing={4} textColor={artColors.textColor} lightColor={artColors.lightColor} animationDuration={3} glowSize={2} />
        <p className="welcome-subtitle">{t("welcome.subtitle") || "A native LLM operating system"}</p>
        {/* Input Form */}
        <form className="welcome-form" onSubmit={handleSubmit}>
          <div className={`welcome-input-container ${isFocused ? "focused" : ""}`} onClick={handleContainerClick}>
            {/* File Uploader - shows when files are uploaded */}
            <div className="file-uploader-container" style={{ display: uploadedFiles.length > 0 ? "block" : "none" }}>
              <FileUploader onFilesAdd={handleFilesAdd} onFileRemove={handleFileRemove} files={uploadedFiles} onDragOverInput={onDragOverInputChange} />
            </div>
            {/* Text Input Area */}
            <div className="input-textarea-wrapper">
              <textarea
                ref={textareaRef}
                className="welcome-textarea"
                placeholder={t("chat.placeholder") || "Ask me anything..."}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                rows={1}
                style={{ height: "auto" }}
              />
            </div>
            {/* Action Buttons Row */}
            <div className="action-buttons-row">
              <div className="left-actions">
                {/* Attachment Button */}
                <div className="icon-btn" ref={attachmentBtnRef} onClick={() => setShowAttachmentMenu(!showAttachmentMenu)} title={t("chat.attachment")}>
                  <AttachmentIcon size={14} />
                </div>
                {/* Workspace Selector */}
                <div
                  className="icon-btn folder-btn"
                  ref={directoryBtnRef}
                  onClick={async () => {
                    await loadWorkspaces();
                    setShowDirectoryMenu(!showDirectoryMenu);
                  }}
                  title={t("chat.selectWorkspace")}
                >
                  <FolderIcon size={14} />
                  <span className="folder-name" title={getSelectedWorkspaceName()}>
                    {getSelectedWorkspaceName()}
                  </span>
                  <ChevronRightIcon size={10} className="chevron" />
                </div>
                {/* Workflow Mode Selector */}
                <div className="icon-btn folder-btn" ref={workflowBtnRef} onClick={() => setShowWorkflowMenu(!showWorkflowMenu)} title={t("chat.selectWorkflowMode") || "Workflow Mode"}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 7h16M4 12h16M4 17h10" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="folder-name" title={selectedWorkflowMode}>
                    {workflowDisplayNames.get(selectedWorkflowMode) || selectedWorkflowMode}
                  </span>
                  <ChevronRightIcon size={10} className="chevron" />
                </div>
                {/* Attachment Menu Dropdown */}
                {showAttachmentMenu && (
                  <div className="attachment-menu" ref={attachmentMenuRef}>
                    <div className="attachment-item" onClick={() => handleAttachment("text")}>
                      <TextFileIcon size={14} />
                      {t("chat.textFile") || "Text File"}
                    </div>
                    <div className="attachment-item" onClick={() => handleAttachment("skill")}>
                      <FileIcon size={14} />
                      {t("chat.skillFile") || "Skill File"}
                    </div>
                  </div>
                )}
                {/* Workspace Dropdown Menu */}
                {showDirectoryMenu && (
                  <div className="directory-menu" ref={directoryMenuRef}>
                    {workspaces.map((workspace) => (
                      <div key={workspace.id} className={`directory-item ${selectedWorkspaceId === workspace.id ? "selected" : ""}`} onClick={() => handleSelectWorkspace(workspace.id)}>
                        {selectedWorkspaceId === workspace.id ? <FolderOpenIcon size={16} className="my-folder-icon" /> : <FolderIcon size={16} className="my-folder-icon" />}
                        <div className="directory-item-content">
                          <div style={{ textAlign: "left" }}>{workspace.name}</div>
                          <div className="workspace-path" title={workspace.workspace_path} style={{ textAlign: "left" }}>
                            {workspace.workspace_path}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {/* Workflow Dropdown Menu */}
                {showWorkflowMenu && (
                  <div className="directory-menu" ref={workflowMenuRef}>
                    {workflowModes.map((mode) => (
                      <div key={mode} className={`directory-item ${selectedWorkflowMode === mode ? "selected" : ""}`} onClick={() => handleWorkflowModeChange(mode)}>
                        <div className="directory-item-content">
                          <div style={{ textAlign: "left" }}>{workflowDisplayNames.get(mode) || mode}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {/* Send Button */}
              <button className={`send-icon-btn ${inputValue.trim() || uploadedFiles.length > 0 ? "active" : ""}`} type="submit" disabled={!inputValue.trim() && uploadedFiles.length === 0} title={t("chat.send")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5L12 19M12 5L5 12M12 5L19 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </form>
        <div className="domain-cards-wrapper" onMouseEnter={() => setIsDomainHovered(true)} onMouseLeave={() => setIsDomainHovered(false)}>
          {/* Floating previous page button - circular, positioned on the left side, vertically centered */}
          {isDomainPaginationEnabled && (
            <button className={`domain-nav-btn domain-nav-prev ${domainPage === 0 ? "disabled" : ""}`} onClick={handleDomainPrevPage} disabled={domainPage === 0} title={isZh ? "上一页" : "Previous"} aria-label={isZh ? "上一页" : "Previous"}>
              <ChevronLeft size={18} />
            </button>
          )}
          {/* Cards grid for the current page */}
          <div className="domain-cards">
            {visibleDomains.map((domain) => (
              <div
                key={domain.id}
                className="domain-card"
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent(APP_WINDOW_EVENTS.SESSION_SELECTED, {
                      detail: {
                        sessionId: "",
                        title: "",
                        subsystem: domain.subsystem,
                      },
                    }),
                  );
                  // Navigate to the target page
                  handleNavigate(domain.pageId, domain.subsystem);
                }}
              >
                <div className="card-bg-emoji">{domain.bgEmoji}</div>
                <div className="card-left">
                  <div className="domain-name">{isZh ? domain.label : domain.labelEn}</div>
                  <div className="domain-desc">{isZh ? domain.description : domain.descriptionEn}</div>
                </div>
                <span className="domain-arrow">→</span>
              </div>
            ))}
          </div>
          {/* Floating next page button - circular, positioned on the right side, vertically centered */}
          {isDomainPaginationEnabled && (
            <button className={`domain-nav-btn domain-nav-next ${domainPage >= totalDomainPages - 1 ? "disabled" : ""}`} onClick={handleDomainNextPage} disabled={domainPage >= totalDomainPages - 1} title={isZh ? "下一页" : "Next"} aria-label={isZh ? "下一页" : "Next"}>
              <ChevronRight size={18} />
            </button>
          )}
        </div>
        {/* Page indicator dots - only shown when pagination is enabled */}
        {isDomainPaginationEnabled && (
          <div className="domain-page-dots">
            {Array.from({ length: totalDomainPages }).map((_, idx) => (
              <span key={idx} className={`domain-page-dot ${idx === domainPage ? "active" : ""}`} onClick={() => setDomainPage(idx)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default WelcomePage;
