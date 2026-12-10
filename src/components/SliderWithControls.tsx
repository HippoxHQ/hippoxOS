import React, { useRef, useEffect, useState } from "react";
interface SliderWithControlsProps {
  label: string;
  icon?: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  onChange: (value: number) => void;
  onSave?: (value: number) => void;
  onReset?: () => void;
  defaultValue?: number;
  disabled?: boolean;
  labelWidth?: string;
  valueWidth?: string;
}
/**
 * A slider component with step buttons, value display, and reset functionality.
 * The slider thumb has a mandatory white border for consistent visibility.
 */
export const SliderWithControls = React.memo<SliderWithControlsProps>(({ label, icon, value, min, max, step = 0.5, displayValue, onChange, onSave, onReset, defaultValue, disabled = false, labelWidth = "52px", valueWidth = "32px" }) => {
  const sliderId = useRef(`slider-${Math.random().toString(36).substr(2, 9)}`);
  const isDraggingRef = useRef(false);
  const hasChangedRef = useRef(false);
  // Local state to prevent parent re-render interference during dragging
  const [localValue, setLocalValue] = useState(value);
  // Sync local value when parent value changes, but only when not dragging
  useEffect(() => {
    if (!isDraggingRef.current) {
      setLocalValue(value);
    }
  }, [value]);
  // Global mouse up handler to finalize drag and trigger save
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current && hasChangedRef.current && onSave) {
        onSave(localValue);
      }
      isDraggingRef.current = false;
      hasChangedRef.current = false;
    };
    const handleGlobalMouseLeave = () => {
      if (isDraggingRef.current && hasChangedRef.current && onSave) {
        onSave(localValue);
      }
      isDraggingRef.current = false;
      hasChangedRef.current = false;
    };
    document.addEventListener("mouseup", handleGlobalMouseUp);
    document.addEventListener("mouseleave", handleGlobalMouseLeave);
    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
      document.removeEventListener("mouseleave", handleGlobalMouseLeave);
    };
  }, [onSave, localValue]);
  /**
   * Handle step button click (left or right arrow)
   */
  const handleStep = (direction: "left" | "right") => {
    const stepValue = step || 1;
    const newValue = direction === "left" ? Math.max(min, localValue - stepValue) : Math.min(max, localValue + stepValue);
    setLocalValue(newValue);
    onChange(newValue);
    if (onSave) {
      onSave(newValue);
    }
  };
  /**
   * Handle range input value change during dragging
   */
  const handleChange = (val: number) => {
    setLocalValue(val);
    onChange(val);
    hasChangedRef.current = true;
  };
  /**
   * Handle mouse down on range input - start dragging
   */
  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    hasChangedRef.current = false;
  };
  /**
   * Handle mouse up on range input - end dragging and trigger save
   */
  const handleMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDraggingRef.current && hasChangedRef.current && onSave) {
      onSave(localValue);
    }
    isDraggingRef.current = false;
    hasChangedRef.current = false;
  };
  /**
   * Handle touch start on range input - start dragging
   */
  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    hasChangedRef.current = false;
  };
  /**
   * Handle touch end on range input - end dragging and trigger save
   */
  const handleTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (isDraggingRef.current && hasChangedRef.current && onSave) {
      onSave(localValue);
    }
    isDraggingRef.current = false;
    hasChangedRef.current = false;
  };
  /**
   * Handle reset button click - restore to default value
   * Uses the onReset callback from parent, which should handle both UI update and save
   */
  const handleReset = () => {
    if (onReset) {
      // Parent handles the reset logic including save
      onReset();
    } else if (defaultValue !== undefined) {
      // Fallback: reset locally and save if possible
      const val = defaultValue;
      setLocalValue(val);
      onChange(val);
      if (onSave) {
        onSave(val);
      }
    }
  };
  // Determine if current value is at bounds
  const isAtMin = localValue <= min;
  const isAtMax = localValue >= max;
  // Stop propagation for the entire component to prevent parent interference
  const handleContainerMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  const handleContainerMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  return (
    <>
      <style>{`
        .${sliderId.current}::-webkit-slider-runnable-track {
          height: 4px;
          background: var(--border-color);
          border-radius: 2px;
        }
        .${sliderId.current}::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--accent-color);
          border: 2px solid #ffffff !important;
          cursor: pointer;
          margin-top: -5px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
        }
        .${sliderId.current}::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 2px 8px rgba(0, 150, 255, 0.4);
          border: 2px solid #ffffff !important;
        }
        .${sliderId.current}::-moz-range-track {
          height: 4px;
          background: var(--border-color);
          border-radius: 2px;
          border: none;
        }
        .${sliderId.current}::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--accent-color);
          border: 2px solid #ffffff !important;
          cursor: pointer;
          margin-top: -2px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
        }
        .${sliderId.current}::-moz-range-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 2px 8px rgba(0, 150, 255, 0.4);
          border: 2px solid #ffffff !important;
        }
        .${sliderId.current}::-ms-track {
          height: 4px;
          background: var(--border-color);
          border-radius: 2px;
          border: none;
          color: transparent;
        }
        .${sliderId.current}::-ms-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--accent-color);
          border: 2px solid #ffffff !important;
          cursor: pointer;
          margin-top: -5px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
        }
        .${sliderId.current}::-ms-fill-lower {
          background: var(--accent-color);
          border-radius: 2px;
        }
        .${sliderId.current}::-ms-fill-upper {
          background: var(--border-color);
          border-radius: 2px;
        }
        .${sliderId.current}:disabled::-webkit-slider-thumb {
          background: var(--text-tertiary);
          border: 2px solid #ffffff !important;
          cursor: default;
        }
        .${sliderId.current}:disabled::-moz-range-thumb {
          background: var(--text-tertiary);
          border: 2px solid #ffffff !important;
          cursor: default;
        }
        .${sliderId.current}:disabled::-ms-thumb {
          background: var(--text-tertiary);
          border: 2px solid #ffffff !important;
          cursor: default;
        }
      `}</style>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          padding: "2px 0",
          minHeight: "28px",
          width: "100%",
        }}
        onMouseDown={handleContainerMouseDown}
        onMouseUp={handleContainerMouseUp}
      >
        {/* Label with optional icon */}
        <span
          style={{
            fontSize: "11px",
            color: "var(--text-secondary)",
            minWidth: labelWidth,
            maxWidth: labelWidth,
            display: "flex",
            alignItems: "center",
            gap: "3px",
            flexShrink: 0,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {icon}
          {label}
        </span>
        <button
          onClick={() => handleStep("left")}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
          disabled={disabled || isAtMin}
          style={{
            width: "18px",
            minWidth: "18px",
            height: "18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--bg-tertiary)",
            border: "1px solid var(--border-color)",
            borderRadius: "3px",
            cursor: disabled || isAtMin ? "default" : "pointer",
            color: disabled || isAtMin ? "var(--text-tertiary)" : "var(--text-secondary)",
            fontSize: "11px",
            flexShrink: 0,
            userSelect: "none",
            padding: 0,
            opacity: disabled || isAtMin ? 0.3 : 1,
          }}
          onMouseEnter={(e) => {
            if (!disabled && !isAtMin) {
              e.currentTarget.style.background = "var(--hover-bg)";
              e.currentTarget.style.color = "var(--text-primary)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--bg-tertiary)";
            e.currentTarget.style.color = disabled || isAtMin ? "var(--text-tertiary)" : "var(--text-secondary)";
          }}
        >
          ‹
        </button>
        <div style={{ flex: 1, minWidth: 0, maxWidth: "100%" }} onMouseDown={(e) => e.stopPropagation()} onMouseUp={(e) => e.stopPropagation()}>
          <input
            type="range"
            className={sliderId.current}
            min={min}
            max={max}
            step={step}
            value={localValue}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              handleChange(val);
            }}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            disabled={disabled}
            style={{
              width: "100%",
              height: "4px",
              background: "transparent",
              borderRadius: "2px",
              outline: "none",
              cursor: disabled ? "default" : "pointer",
              WebkitAppearance: "none",
              appearance: "none",
              opacity: disabled ? 0.4 : 1,
              margin: 0,
              padding: 0,
              verticalAlign: "middle",
              marginTop: "-5px",
            }}
          />
        </div>
        {/* Right step button */}
        <button
          onClick={() => handleStep("right")}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
          disabled={disabled || isAtMax}
          style={{
            width: "18px",
            minWidth: "18px",
            height: "18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--bg-tertiary)",
            border: "1px solid var(--border-color)",
            borderRadius: "3px",
            cursor: disabled || isAtMax ? "default" : "pointer",
            color: disabled || isAtMax ? "var(--text-tertiary)" : "var(--text-secondary)",
            fontSize: "11px",
            flexShrink: 0,
            userSelect: "none",
            padding: 0,
            opacity: disabled || isAtMax ? 0.3 : 1,
          }}
          onMouseEnter={(e) => {
            if (!disabled && !isAtMax) {
              e.currentTarget.style.background = "var(--hover-bg)";
              e.currentTarget.style.color = "var(--text-primary)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--bg-tertiary)";
            e.currentTarget.style.color = disabled || isAtMax ? "var(--text-tertiary)" : "var(--text-secondary)";
          }}
        >
          ›
        </button>
        {/* Value display */}
        <span
          style={{
            fontSize: "11px",
            color: "var(--text-secondary)",
            minWidth: valueWidth,
            maxWidth: valueWidth,
            textAlign: "right",
            fontFamily: "monospace",
            flexShrink: 0,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {displayValue}
        </span>
        {/* Reset button */}
        {defaultValue !== undefined && onReset && (
          <button
            onClick={handleReset}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}
            disabled={disabled || localValue === defaultValue}
            style={{
              width: "18px",
              minWidth: "18px",
              height: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "1px solid var(--border-color)",
              borderRadius: "3px",
              cursor: disabled || localValue === defaultValue ? "default" : "pointer",
              color: disabled || localValue === defaultValue ? "var(--text-tertiary)" : "var(--text-secondary)",
              fontSize: "10px",
              flexShrink: 0,
              userSelect: "none",
              padding: 0,
              opacity: disabled || localValue === defaultValue ? 0.25 : 0.6,
            }}
            onMouseEnter={(e) => {
              if (!disabled && localValue !== defaultValue) {
                e.currentTarget.style.background = "var(--hover-bg)";
                e.currentTarget.style.color = "var(--text-primary)";
                e.currentTarget.style.opacity = "1";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = disabled || localValue === defaultValue ? "var(--text-tertiary)" : "var(--text-secondary)";
              e.currentTarget.style.opacity = disabled || localValue === defaultValue ? "0.25" : "0.6";
            }}
            title="Reset to default value"
          >
            ↺
          </button>
        )}
      </div>
    </>
  );
});
SliderWithControls.displayName = "SliderWithControls";
