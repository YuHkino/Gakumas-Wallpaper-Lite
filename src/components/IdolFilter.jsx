import React from "react";
import { idols } from "../catalog";
import usePanelPresence from "../usePanelPresence";

export default function IdolFilter({ label, value, onChange }) {
  const [open, setOpen] = React.useState(false);
  const dropdown = usePanelPresence(open);
  const [scrollEdges, setScrollEdges] = React.useState({ atTop: true, atBottom: true });
  const root = React.useRef(null);
  const trigger = React.useRef(null);
  const menu = React.useRef(null);
  const id = React.useId();
  const options = [{ id: "", name: label }, ...idols];
  const selected = Math.max(0, options.findIndex((option) => option.id === value));

  const updateScrollEdges = React.useCallback(() => {
    const list = menu.current;
    if (!list) return;
    const limit = list.scrollHeight - list.clientHeight;
    setScrollEdges({ atTop: list.scrollTop <= 0, atBottom: list.scrollTop >= limit - 1 });
  }, []);

  React.useLayoutEffect(() => {
    const list = menu.current;
    if (!open || !list) return;
    list.querySelector('[aria-selected="true"]')?.focus();
    updateScrollEdges();
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(updateScrollEdges);
    observer.observe(list);
    return () => observer.disconnect();
  }, [open, updateScrollEdges]);

  React.useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("click", closeOutside);
    return () => document.removeEventListener("click", closeOutside);
  }, [open]);

  const closeAndFocus = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  const scrollByPage = (direction) => {
    const list = menu.current;
    const limit = list.scrollHeight - list.clientHeight;
    const next = list.scrollTop + direction * Math.max(32, Math.round(list.clientHeight * 0.65));
    list.scrollTop = Math.max(0, Math.min(limit, next));
    updateScrollEdges();
  };

  const handleMenuKey = (event, index) => {
    const last = options.length - 1;
    const targets = { ArrowDown: Math.min(last, index + 1), ArrowUp: Math.max(0, index - 1), Home: 0, End: last };
    if (Object.hasOwn(targets, event.key)) {
      event.preventDefault();
      menu.current?.children[targets[event.key]]?.focus();
    }
  };

  return (
    <div
      className="idol-filter"
      ref={root}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          closeAndFocus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="idol-filter-trigger"
        aria-haspopup="listbox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span>{options[selected].name}</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {dropdown.present && (
        <div className="idol-filter-menu wallpaper-panel" {...dropdown.panelProps}>
          <div id={id} ref={menu} role="listbox" aria-label={label} className="idol-filter-options" onScroll={updateScrollEdges}>
            {options.map((option, index) => (
              <button
                type="button"
                key={option.id}
                role="option"
                aria-selected={index === selected}
                tabIndex={-1}
                onKeyDown={(event) => handleMenuKey(event, index)}
                onClick={() => { onChange(option.id); closeAndFocus(); }}
              >
                {option.name}
                {index === selected && (
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m3 8 3 3 7-7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
          <div className="playlist-scroll">
            <button
              type="button"
              className="playlist-scroll-button"
              aria-label="向上滚动偶像列表"
              aria-controls={id}
              aria-disabled={scrollEdges.atTop}
              onClick={() => scrollByPage(-1)}
            >
              <img src="./assets/icons/upBar.png" alt="" />
            </button>
            <button
              type="button"
              className="playlist-scroll-button"
              aria-label="向下滚动偶像列表"
              aria-controls={id}
              aria-disabled={scrollEdges.atBottom}
              onClick={() => scrollByPage(1)}
            >
              <img src="./assets/icons/downBar.png" alt="" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
