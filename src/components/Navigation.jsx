import React from "react";
import Optionbar, { SettingsIcon } from "./Optionbar";
import CopyrightCredits from "./CopyrightCredits";
import usePanelPresence from "../usePanelPresence";

const Navigation = (props) => {
  const [activate, setActivate] = React.useState(false);
  const optionsPanel = usePanelPresence(activate);
  const [aboutOpen, setAboutOpen] = React.useState(false);
  const aboutTrigger = React.useRef(null);
  const menuId = React.useId();
  const [keyPress] = React.useState(() => new Audio());
  const onActivate = () => {
    setActivate(!activate);
    keyPress.src = "./assets/audios/notes.mp3";
    keyPress.volume = props.uiVolume;
    keyPress.play().catch(() => {});
  };
  return (
    <div className="settings-menu">
      <button
        type="button"
        className="navigation wallpaper-panel"
        onClick={onActivate}
        aria-expanded={activate}
        aria-controls={activate ? menuId : undefined}
        aria-label="设置"
      >
        <SettingsIcon name="settings" />
      </button>
      {optionsPanel.present ? (
        <Optionbar
          panelProps={optionsPanel.panelProps}
          id={menuId}
          uiVolume={props.uiVolume}
          playerHandler={props.playerHandler}
          clockHandler={props.clockHandler}
          playlistHandler={props.playlistHandler}
          visualizerHandler={props.visualizerHandler}
          changeSong={props.changeSong}
          lyricsHandler={props.lyricsHandler}
          aboutLabel={props.language.startsWith("zh") ? "关于此壁纸" : "About this wallpaper"}
          aboutRef={aboutTrigger}
          onAbout={() => setAboutOpen(true)}
        />
      ) : null}
      {aboutOpen && (
        <CopyrightCredits
          language={props.language}
          onClose={() => {
            setAboutOpen(false);
            aboutTrigger.current?.focus();
          }}
        />
      )}
    </div>
  );
};

export default Navigation;
