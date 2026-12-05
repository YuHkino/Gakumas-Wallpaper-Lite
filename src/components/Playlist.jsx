import React from "react";
import PlaylistItem from "./PlaylistItem";
import IdolFilter from "./IdolFilter";

const Playlist = (props) => {
  const [playlistPages, setPlaylistPages] = React.useState(0);
  const [titleSize, setTitleSize] = React.useState(1);
  let keypress = new Audio();

  const audioPlay = (e) => {
    keypress.src = `./assets/audios/${e === 0 ? "notes" : "keypress"}.mp3`;
    keypress.volume = props.uiVolume;
    keypress.play().catch(() => {});
  };

  const onFooter = (x, y) => {
    if (x === true) {
      props.addSong(props.song.id, y);
    } else {
      props.removeSong(y);
    }
    audioPlay(0);
  };

  const { visibleSongs, song } = props;
  const pageCount = Math.max(1, Math.ceil(visibleSongs.length / 5));
  const page = Math.min(playlistPages, pageCount - 1);

  const onPages = (direction) => {
    setPlaylistPages((page + direction + pageCount) % pageCount);
    audioPlay(1);
  };

  const onChangeMode = (mode) => {
    props.changeMode(mode);
    audioPlay(0);
  };

  const includedInPlaylist = (index) => props.songList[index - 1].includes(song.id);

  React.useEffect(() => {
    const index = visibleSongs.findIndex((entry) => entry.id === song.id);
    setPlaylistPages(Math.floor(Math.max(0, index) / 5));
  }, [song.id, visibleSongs]);

  React.useLayoutEffect(() => {
    const updateTitleSize = () => {
      if (window.innerWidth <= 1370) {
        setTitleSize(0.875); //0.875
      } else {
        setTitleSize(1);
      }
    }
    updateTitleSize();
    window.addEventListener("resize", updateTitleSize);
    return () => window.removeEventListener("resize", updateTitleSize);
  }, []);

  return (
    <div className="playlist wallpaper-panel" {...props.panelProps} style={{ fontSize: `${titleSize * props.textSize}rem` }}>
      <div className="playlistNavigation playlist-tabs" data-mode={props.mode}>
        <span className="playlist-tab-highlight" aria-hidden="true" />
        {[0, 1, 2].map((mode) => (
          <button type="button" key={mode} aria-pressed={props.mode === mode} onClick={() => onChangeMode(mode)}>
            {mode === 0 ? props.translate("default") : props.translate("playlistNumber", mode)}
          </button>
        ))}
      </div>
      <IdolFilter label={props.translate("allIdols")} value={props.idolId} onChange={props.setIdolId} />
      <div className="playlist-container">
        <div className="playlist-item-container">
          {!visibleSongs.length && <p className="playlist-empty">{props.translate("emptyPlaylist")}</p>}
          {visibleSongs.slice(page * 5, page * 5 + 5).map(
            (entry, index) => (
              <PlaylistItem
                uiVolume={props.uiVolume}
                key={entry.id}
                song={entry}
                index={page * 5 + index + 1}
                active={song.id === entry.id}
                changeId={props.changeId}
                titleDisplay={props.titleDisplay}
              />
            ),
          )}
        </div>
        <div className="playlist-scroll">
          <button
            type="button"
            aria-label="上一页"
            className="playlist-scroll-button"
            onClick={() => onPages(-1)}
          >
            <img src="./assets/icons/upBar.png" alt="" />
          </button>
          <button
            type="button"
            aria-label="下一页"
            className="playlist-scroll-button"
            onClick={() => onPages(1)}
          >
            <img src="./assets/icons/downBar.png" alt="" />
          </button>
        </div>
      </div>
      <div className="playlistNavigation playlist-footer">
        {props.mode === 0 ? (
          <>
            <button
              className="w-1/2 h-full"
              onClick={() => onFooter(!includedInPlaylist(1), 1)}
            >
              {includedInPlaylist(1) ? "-" : "+"} {props.translate("playlistNumber", 1)}
            </button>
            <button className="w-1/2 h-full" onClick={() => onFooter(!includedInPlaylist(2), 2)}>
              {includedInPlaylist(2) ? "-" : "+"} {props.translate("playlistNumber", 2)}
            </button>
          </>
        ) : (
          <>
            <button
              className="h-full w-full"
              disabled={!includedInPlaylist(props.mode)}
              onClick={() => onFooter(false, props.mode)}
            >
              {props.translate("removeCurrentSong")}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Playlist;
