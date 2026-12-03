import React from "react";
import "./PlayerControls.css";

const icons = {
  play: <path fill="currentColor" d="M7.5 4.2c0-.9.9-1.4 1.7-.9l12 7.8c.7.4.7 1.4 0 1.8l-12 7.8c-.8.5-1.7 0-1.7-.9z" />,
  pause: <g fill="currentColor" stroke="none"><rect x="6" y="4.5" width="4.5" height="15" rx="1.2" /><rect x="13.5" y="4.5" width="4.5" height="15" rx="1.2" /></g>,
  previous: <path fill="currentColor" d="M5 5a1 1 0 0 1 1 1v12a1 1 0 0 1-2 0V6a1 1 0 0 1 1-1Zm13.2.2L7.6 11.1a1 1 0 0 0 0 1.8l10.6 5.9a1 1 0 0 0 1.5-.9V6.1a1 1 0 0 0-1.5-.9Z" />,
  next: <path fill="currentColor" d="M19 5a1 1 0 0 1 1 1v12a1 1 0 0 1-2 0V6a1 1 0 0 1 1-1Zm-13.2.2 10.6 5.9a1 1 0 0 1 0 1.8L5.8 18.8a1 1 0 0 1-1.5-.9V6.1a1 1 0 0 1 1.5-.9Z" />,
  repeat: <path d="M20 7.5H7.5A4.5 4.5 0 0 0 3 12m14-8 3.5 3.5L17 11m-13 5.5h12.5A4.5 4.5 0 0 0 21 12m-14 8-3.5-3.5L7 13" />,
  shuffle: <path d="M3 6h2c5 0 9 12 14 12h2m-3-3 3 3-3 3M3 18h2c1.4 0 2.7-1 4-2.5m6-7c1.3-1.5 2.6-2.5 4-2.5h2m-3-3 3 3-3 3" />,
  volumeDown: <><path d="M3.5 9h4l4.5-4v14l-4.5-4h-4v-6Z" fill="currentColor" /><path d="M16 12h6" /></>,
  volumeUp: <><path d="M3.5 9h4l4.5-4v14l-4.5-4h-4v-6Z" fill="currentColor" /><path d="M16 12h6m-3-3v6" /></>,
};

export function ControlButton({ label, icon, primary = false, ...props }) {
  return (
    <button
      type="button"
      className={primary ? "dock-button dock-primary" : "dock-button"}
      aria-label={label}
      title={label}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {icons[icon]}

      </svg>
    </button>
  );
}

const VOLUME_HIDE_DELAY = 2400;

export function VolumeControl({ value, onChange, onNudge, children }) {
  const [highlightedAmount, setHighlightedAmount] = React.useState(null);
  const open = highlightedAmount !== null;
  const id = React.useId();
  const timer = React.useRef();
  const activePointer = React.useRef(null);
  const panel = React.useRef(null);
  const lastTrigger = React.useRef(null);

  const close = () => {
    clearTimeout(timer.current);
    activePointer.current = null;
    if (panel.current?.contains(document.activeElement)) {
      lastTrigger.current?.focus();
    }
    setHighlightedAmount(null);
  };

  const restartTimer = () => {
    clearTimeout(timer.current);
    if (activePointer.current === null) timer.current = setTimeout(close, VOLUME_HIDE_DELAY);
  };

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const finishAdjustment = (event) => {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    restartTimer();
  };

  const volumeButtonProps = (amount) => ({
    "aria-expanded": highlightedAmount === amount,
    "aria-controls": id,
    onClick: (event) => {
      lastTrigger.current = event.currentTarget;
      onNudge(amount);
      setHighlightedAmount(amount);
      restartTimer();
    },
  });

  return (
    <div
      className="dock-controls"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) close();
      }}
    >
      {children(volumeButtonProps)}
      <div ref={panel} id={id} className="volume-popover wallpaper-panel" data-open={open} aria-hidden={!open}>
        <span className="volume-heading">音量 <span>{value}%</span></span>
        <div className="volume-adjustment">
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            className="dock-range"
            style={{ "--range-fill": `${value}%` }}
            aria-label="音量"
            aria-valuetext={`${value}%`}
            disabled={!open}
            value={value}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              activePointer.current = event.pointerId;
              clearTimeout(timer.current);
              event.currentTarget.setPointerCapture?.(event.pointerId);
            }}
            onPointerUp={finishAdjustment}
            onPointerCancel={finishAdjustment}
            onLostPointerCapture={finishAdjustment}
            onChange={(event) => {
              onChange(event.target.valueAsNumber);
              restartTimer();
            }}
          />
        </div>
      </div>
    </div>
  );
}
