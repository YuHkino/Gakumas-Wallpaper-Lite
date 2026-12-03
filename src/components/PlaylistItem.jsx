import React from "react";
import { getSongTitle } from "../catalog";

const PlaylistItem = (props) => {
  let keypress = new Audio();
  const clickHandle = () => {
    props.changeId(props.song.id);
    keypress.src = "./assets/audios/keypress.mp3";
    keypress.volume = props.uiVolume;
    keypress.play().catch(() => {});
  };

  const title = getSongTitle(props.song, props.titleDisplay);

  return (
    <div className="playlist-item">
      <button
        title={`${title} · ${props.song.idolName}`}
        className="playlist-song"
        onClick={clickHandle}
        aria-current={props.active ? "true" : undefined}
      >
        {props.index}. {title}
      </button>
    </div>
  );
};

export default PlaylistItem;
