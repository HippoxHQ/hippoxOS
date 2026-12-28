import React from "react";
/** Shared black/white loading overlay with shimmer sweep. */
const CommonLoadingOverlay: React.FC<{ label?: string; shimmer?: boolean; top?: number }> = ({ label, shimmer = true, top = 0 }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: top,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(20, 20, 24, 0.55)",
        backdropFilter: "blur(4px) saturate(0.2)",
        WebkitBackdropFilter: "blur(4px) saturate(0.2)",
        border: "1px solid rgba(255,255,255,0.15)",
        boxShadow: "inset 0 0 30px rgba(255,255,255,0.06), 0 0 20px rgba(0,0,0,0.2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 5,
        overflow: "hidden",
      }}
    >
      {shimmer && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.10) 45%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0.10) 55%, transparent 70%)",
            backgroundSize: "200% 100%",
            animation: "commonLoadingOverlayShimmer 2s ease-in-out infinite",
            pointerEvents: "none",
          }}
        />
      )}
      {label && <span style={{ fontSize: "11px", color: "var(--text-secondary)", position: "relative", zIndex: 1 }}>{label}</span>}
      <style>{`@keyframes commonLoadingOverlayShimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }`}</style>
    </div>
  );
};
export default React.memo(CommonLoadingOverlay);
