import React from "react";

const icons = {
  settings: <><path d="M21 12 C21 13.18 18.72 13.81 18.37 14.64 C18.03 15.47 19.2 17.53 18.36 18.36 C17.53 19.2 15.47 18.03 14.64 18.37 C13.81 18.72 13.18 21 12 21 C10.82 21 10.19 18.72 9.36 18.37 C8.53 18.03 6.47 19.2 5.64 18.36 C4.8 17.53 5.97 15.47 5.63 14.64 C5.28 13.81 3 13.18 3 12 C3 10.82 5.28 10.19 5.63 9.36 C5.97 8.53 4.8 6.47 5.64 5.64 C6.47 4.8 8.53 5.97 9.36 5.63 C10.19 5.28 10.82 3 12 3 C13.18 3 13.81 5.28 14.64 5.63 C15.47 5.97 17.53 4.8 18.36 5.64 C19.2 6.47 18.03 8.53 18.37 9.36 C18.72 10.19 21 10.82 21 12 Z" /><circle cx="12" cy="12" r="3" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.2 1.8" /></>,
  spectrum: <path d="M4 10v4m4-7v10m4-13v16m4-12v8m4-6v4" />,
  cover: <><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><circle cx="15.8" cy="8.7" r="1.3" /><path d="m4 16 4.5-4.5a1.4 1.4 0 0 1 2 0l7.5 7.5" /></>,
  player: <><path d="M4.3 14v-2a7.7 7.7 0 0 1 15.4 0v2" /><rect x="4.3" y="12.5" width="4" height="6.5" rx="1.6" /><rect x="15.7" y="12.5" width="4" height="6.5" rx="1.6" /></>,
  playlist: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.5 6h.1m-.1 6h.1m-.1 6h.1" strokeWidth="2.6" /></>,
  lyrics: <path d="M5 6h14M5 10h11M5 14h14M5 18h8" />,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5m0-8h.01" /></>,
};

export function SettingsIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

export default function Optionbar(props) {
  const [keypress] = React.useState(() => new Audio());
  const items = [
    ["clock", "时钟", props.clockHandler],
    ["spectrum", "频谱", props.visualizerHandler],
    ["cover", "切换曲目", () => props.changeSong(true)],
    ["player", "播放器", props.playerHandler],
    ["playlist", "歌单", props.playlistHandler],
    ["lyrics", "歌词", props.lyricsHandler],
    ["info", props.aboutLabel, props.onAbout, { ref: props.aboutRef, "aria-haspopup": "dialog" }],
  ];

  const activate = (action) => {
    action();
    keypress.src = "./assets/audios/keypress.mp3";
    keypress.volume = props.uiVolume;
    keypress.play().catch(() => {});
  };

  return (
    <div className="optionBar wallpaper-panel" id={props.id} role="group" aria-label="显示选项" {...props.panelProps}>
      {items.filter(([, , action]) => action).map(([icon, label, action, buttonProps]) => (
        <button
          type="button"
          className="optionIcon"
          data-icon={icon}
          aria-label={label}
          title={label}
          onClick={() => activate(action)}
          key={icon}
          {...buttonProps}
        >
          <SettingsIcon name={icon} />
        </button>
      ))}
    </div>
  );
}
