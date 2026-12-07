import React, { useCallback, useEffect, useState } from "react";
import WordHomeTab from "./tabs/WordHomeTab";
import WordInsertTab from "./tabs/WordInsertTab";
import WordLayoutTab from "./tabs/WordLayoutTab";
import WordReferencesTab from "./tabs/WordReferencesTab";
import WordReviewTab from "./tabs/WordReviewTab";
import WordToolsTab from "./tabs/WordToolsTab";
import WordViewTab from "./tabs/WordViewTab";
import { getWordFileState, subscribeWordFileState, setActiveTab } from "../OfficeWordFileState";
export interface WordToolbarProps {
  isZh: boolean;
}
/** Tab definitions. */
const TABS = [
  { id: "home", labelZh: "开始", labelEn: "Home" },
  { id: "insert", labelZh: "插入", labelEn: "Insert" },
  { id: "layout", labelZh: "页面", labelEn: "Layout" },
  { id: "references", labelZh: "引用", labelEn: "References" },
  { id: "review", labelZh: "审阅", labelEn: "Review" },
  { id: "view", labelZh: "视图", labelEn: "View" },
  { id: "tools", labelZh: "工具", labelEn: "Tools" },
];
/**
 * Word ribbon toolbar with multiple tabs.
 */
export const WordToolbar: React.FC<WordToolbarProps> = ({ isZh }) => {
  const [activeTab, setActiveTabState] = useState<string>(() => getWordFileState().activeTab);
  /** Sync active tab from state. */
  useEffect(() => {
    const unsubscribe = subscribeWordFileState((state) => {
      setActiveTabState(state.activeTab);
    });
    return unsubscribe;
  }, []);
  /** Handle tab click. */
  const handleTabClick = useCallback((tabId: string) => {
    setActiveTab(tabId);
    setActiveTabState(tabId);
  }, []);
  /** Render the active tab content. */
  const renderTabContent = () => {
    switch (activeTab) {
      case "home":
        return <WordHomeTab isZh={isZh} />;
      case "insert":
        return <WordInsertTab isZh={isZh} />;
      case "layout":
        return <WordLayoutTab isZh={isZh} />;
      case "references":
        return <WordReferencesTab isZh={isZh} />;
      case "review":
        return <WordReviewTab isZh={isZh} />;
      case "view":
        return <WordViewTab isZh={isZh} />;
      case "tools":
        return <WordToolsTab isZh={isZh} />;
      default:
        return <WordHomeTab isZh={isZh} />;
    }
  };
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border-color)",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: "28px",
          minHeight: "28px",
          padding: "0 6px",
          gap: "2px",
          borderBottom: "1px solid var(--border-color)",
        }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTabClick(tab.id)}
            style={{
              height: "24px",
              padding: "0 10px",
              fontSize: "11px",
              borderRadius: "3px",
              border: "none",
              background: activeTab === tab.id ? "var(--hover-bg)" : "transparent",
              color: activeTab === tab.id ? "var(--accent-color)" : "var(--text-secondary)",
              cursor: "pointer",
              fontWeight: activeTab === tab.id ? 600 : 400,
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab.id) e.currentTarget.style.background = "var(--hover-bg)";
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab.id) e.currentTarget.style.background = "transparent";
            }}
          >
            {isZh ? tab.labelZh : tab.labelEn}
          </button>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "2px",
          padding: "4px 8px",
          minHeight: "48px",
        }}
      >
        {renderTabContent()}
      </div>
    </div>
  );
};
