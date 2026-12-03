import React from "react";
import Optionbar, { SettingsIcon } from "./Optionbar";

const Navigation = (props) => {
  const [activate, setActivate] = React.useState(false);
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
      {activate ? (
        <Optionbar
          id={menuId}
          uiVolume={props.uiVolume}
          playerHandler={props.playerHandler}
          clockHandler={props.clockHandler}
          playlistHandler={props.playlistHandler}
          visualizerHandler={props.visualizerHandler}
          changeSong={props.changeSong}
          lyricsHandler={props.lyricsHandler}
        />
      ) : null}

    </div>
  );
};

export default Navigation;
