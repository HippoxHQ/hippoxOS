import React from "react";
import { MessageIcon, FileTextIcon, CrystalIcon, SettingsIcon, FireIcon, TrophyIcon } from "./icons";
import { formatNumber } from "./utils";
import { showTooltip } from "../../components/Tooltip";
interface UserProfileHeaderProps {
  t: (key: string, params?: any) => string;
  stats: {
    username: string;
    totalSessions: number;
    totalMessages: number;
    totalTokensUsed: number;
    streakDays: number;
    longestStreak: number;
    achievements?: any[];
  };
  totalTaskCount: number;
}
export const UserProfileHeader: React.FC<UserProfileHeaderProps> = ({ t, stats, totalTaskCount }) => {
  const isZh = t("i18n") === "zh";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "12px 16px",
        background: "var(--bg-secondary)",
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, var(--accent-color), #8b5cf6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
          fontWeight: 600,
          color: "white",
          flexShrink: 0,
        }}
        onMouseEnter={(e) => showTooltip(stats.username || (isZh ? "用户" : "User"), e.currentTarget)}
      >
        {stats.username?.charAt(0) || "U"}
      </div>
      {/* Name */}
      <div style={{ flexShrink: 0, minWidth: "140px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "15px",
              fontWeight: 600,
              color: "var(--text-primary)",
            }}
          >
            {stats.username || (isZh ? "用户" : "User")}
          </span>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            {stats.achievements?.map((ach: any, idx: number) => (
              <span
                key={idx}
                style={{
                  fontSize: "11px",
                  opacity: ach.unlocked ? 1 : 0.3,
                  cursor: "default",
                  display: "inline-flex",
                  alignItems: "center",
                }}
                onMouseEnter={(e) => showTooltip(ach.unlocked ? ach.name : `${ach.name} (${isZh ? "未解锁" : "Locked"})`, e.currentTarget)}
              >
                {ach.icon}
              </span>
            ))}
          </div>
        </div>
      </div>
      {/* Stats Grid */}
      <div
        style={{
          flex: "0 0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(85px, auto))",
          gap: "6px 12px",
          marginLeft: "auto",
        }}
      >
        {/* Sessions */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }} onMouseEnter={(e) => showTooltip(isZh ? "总会话数" : "Total sessions", e.currentTarget)}>
          <span style={{ fontSize: "13px", flexShrink: 0, color: "var(--text-secondary)" }}>
            <MessageIcon />
          </span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2, whiteSpace: "nowrap" }}>{stats.totalSessions}</div>
            <div style={{ fontSize: "8px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{isZh ? "会话" : "Sessions"}</div>
          </div>
        </div>
        {/* Messages */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }} onMouseEnter={(e) => showTooltip(isZh ? "总消息数" : "Total messages", e.currentTarget)}>
          <span style={{ fontSize: "13px", flexShrink: 0, color: "var(--text-secondary)" }}>
            <FileTextIcon />
          </span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2, whiteSpace: "nowrap" }}>{formatNumber(stats.totalMessages)}</div>
            <div style={{ fontSize: "8px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{isZh ? "消息" : "Messages"}</div>
          </div>
        </div>
        {/* Tokens */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }} onMouseEnter={(e) => showTooltip(isZh ? "总 Token 数" : "Total tokens", e.currentTarget)}>
          <span style={{ fontSize: "13px", flexShrink: 0, color: "var(--text-secondary)" }}>
            <CrystalIcon />
          </span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2, whiteSpace: "nowrap" }}>{formatNumber(stats.totalTokensUsed)}</div>
            <div style={{ fontSize: "8px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>Token</div>
          </div>
        </div>
        {/* Tasks */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }} onMouseEnter={(e) => showTooltip(isZh ? "总任务数" : "Total tasks", e.currentTarget)}>
          <span style={{ fontSize: "13px", flexShrink: 0, color: "var(--text-secondary)" }}>
            <SettingsIcon />
          </span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2, whiteSpace: "nowrap" }}>{formatNumber(totalTaskCount)}</div>
            <div style={{ fontSize: "8px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{isZh ? "任务" : "Tasks"}</div>
          </div>
        </div>
        {/* Streak */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }} onMouseEnter={(e) => showTooltip(isZh ? "当前连续天数" : "Current streak", e.currentTarget)}>
          <span style={{ fontSize: "13px", flexShrink: 0, color: "var(--text-secondary)" }}>
            <FireIcon />
          </span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2, whiteSpace: "nowrap" }}>
              {stats.streakDays}
              <span style={{ fontSize: "9px", color: "var(--text-muted)" }}>{isZh ? "天" : "d"}</span>
            </div>
            <div style={{ fontSize: "8px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{isZh ? "连续" : "Streak"}</div>
          </div>
        </div>
        {/* Longest streak */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }} onMouseEnter={(e) => showTooltip(isZh ? "最长连续天数" : "Longest streak", e.currentTarget)}>
          <span style={{ fontSize: "13px", flexShrink: 0, color: "var(--text-secondary)" }}>
            <TrophyIcon />
          </span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2, whiteSpace: "nowrap" }}>
              {stats.longestStreak}
              <span style={{ fontSize: "9px", color: "var(--text-muted)" }}>{isZh ? "天" : "d"}</span>
            </div>
            <div style={{ fontSize: "8px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{isZh ? "最长" : "Longest"}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
