import React from "react";
export interface WordRulerProps {
  /** Page width in pixels. */
  pageWidth: number;
  /** Left margin in pixels. */
  marginLeft: number;
  /** Right margin in pixels. */
  marginRight: number;
}
/** Tick interval in pixels. */
const TICK_INTERVAL = 20;
/**
 * Horizontal ruler with margin indicators, spanning full width.
 */
export const WordRuler: React.FC<WordRulerProps> = ({ pageWidth, marginLeft, marginRight }) => {
  const ticks: number[] = [];
  for (let x = 0; x <= pageWidth; x += TICK_INTERVAL) {
    ticks.push(x);
  }
  return (
    <div
      style={{
        height: "20px",
        minHeight: "20px",
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border-color)",
        position: "relative",
        overflow: "hidden",
        flexShrink: 0,
        width: "100%",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          width: `${pageWidth}px`,
          height: "100%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: `${marginLeft}px`,
            height: "100%",
            background: "var(--hover-bg)",
            borderRight: "1px solid var(--accent-color)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: `${marginRight}px`,
            height: "100%",
            background: "var(--hover-bg)",
            borderLeft: "1px solid var(--accent-color)",
          }}
        />
        {ticks.map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: `${x}px`,
              bottom: 0,
              width: "1px",
              height: x % 100 === 0 ? "10px" : x % 50 === 0 ? "7px" : "4px",
              background: "var(--text-tertiary)",
            }}
          />
        ))}
        {ticks
          .filter((x) => x % 100 === 0)
          .map((x) => (
            <span
              key={`num-${x}`}
              style={{
                position: "absolute",
                left: `${x + 2}px`,
                bottom: "8px",
                fontSize: "8px",
                color: "var(--text-tertiary)",
                userSelect: "none",
              }}
            >
              {x / 10}
            </span>
          ))}
      </div>
    </div>
  );
};
