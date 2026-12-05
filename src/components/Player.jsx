import React from "react";
import { assetUrl, getSongTitle } from "../catalog";
import { useEffectEvent, toReadableTime } from "../helpers";
import { ControlButton, VolumeControl } from "./PlayerControls";

const PlaybackPlayer = (props) => {
  const [keypress] = React.useState(() => new Audio());
  const [userPaused, setUserPaused] = React.useState(true);
  const [trackProgress, setProgress] = React.useState(0);
  const scrub = React.useRef(null);
  const [volumePercent, setVolumePercent] = React.useState(() => {
    const storedVolume = Number(localStorage.getItem("volume") ?? 0.2);
    return storedVolume >= 0 && storedVolume <= 1 ? Math.round(storedVolume * 100) : 20;
  });
  const [duration, setDuration] = React.useState(0);

  const audioRef = React.useRef(props.audioRef.current);
  const { audioPath } = props.song;

  const clickAudio = () => {
    keypress.src = "./assets/audios/keypress.mp3";
    keypress.volume = props.uiVolume;
    keypress.play().catch(() => {});
  };

  const seekTo = (value) => {
    const audio = audioRef.current;
    audio.currentTime = value;
    setProgress(audio.currentTime);
  };

  const onScrub = (value) => {
    if (!scrub.current) {
      seekTo(value);
      return;
    }
    scrub.current.position = value;
    setProgress(value);
  };

  const startScrub = (event) => {
    if (event.button !== 0 || scrub.current) return;
    scrub.current = { pointerId: event.pointerId, position: null };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const finishScrub = (event) => {
    const pending = scrub.current;
    if (!pending || pending.pointerId !== event.pointerId) return;
    scrub.current = null;
    if (event.type === "pointerup" && pending.position !== null) {
      seekTo(pending.position);
      setUserPaused(false);
    } else {
      setProgress(audioRef.current.currentTime);
    }
  };

  const prevButton = () => {
    if (audioRef.current.currentTime >= 3) {
      audioRef.current.currentTime = 0;
    } else {
      //Just send False
      props.changeSong(false);
    }

    clickAudio();
  };

  const skipButton = (e) => {
    //Just send True
    const changed = props.changeSong(true);
    if (e) {
      clickAudio();
    }
    return changed;
  };

  const playButton = () => {
    setUserPaused(false);
    clickAudio();
  };

  const pauseButton = () => {
    setUserPaused(true);
    clickAudio();
  };

  const adjustVolume = (amount) => {
    setVolumePercent((current) => Math.min(100, Math.max(0, current + amount)));
    clickAudio();
  };

  const onReplay = () => {
    props.reShuffle("replay", props.replay === true ? false : true);
    clickAudio();
  };

  const shuffle = () => {
    props.reShuffle("shuffle", props.shuffle === true ? false : true);
    clickAudio();
  };

  React.useEffect(() => {
    const volume = volumePercent / 100;
    audioRef.current.volume = volume;
    localStorage.setItem("volume", volume);
  }, [volumePercent]);

  React.useEffect(() => {
    const audio = audioRef.current;
    scrub.current = null;
    audio.pause();
    audio.src = assetUrl(audioPath);
    setProgress(0);
    setDuration(0);
    setUserPaused(false);
  }, [audioPath, props.song.id]);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (userPaused || props.wpePaused) {
      audio.pause();
    } else {
      audio.play().catch((error) => {
        if (error.name !== "AbortError") setUserPaused(true);
      });
    }
  }, [audioPath, props.song.id, userPaused, props.wpePaused]);

  React.useEffect(() => {
    const audio = audioRef.current;
    return () => audio.pause();
  }, []);

  //July 2023 Resizing Update
  const [titleSize, setTitleSize] = React.useState(1.25);

  React.useLayoutEffect(() => {
    const updateTitleSize = () => {
      if (window.innerWidth <= 1370) {
        setTitleSize(0.875);
      } else {
        setTitleSize(1.25);
      }
    }
    updateTitleSize();
    window.addEventListener("resize", updateTitleSize);
    return () => window.removeEventListener("resize", updateTitleSize);
  }, []);

  React.useEffect(() => {
    const audio = audioRef.current;
    const updateProgress = () => {
      if (!scrub.current && !audio.seeking) setProgress(audio.currentTime);
    };
    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("seeked", updateProgress);
    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("seeked", updateProgress);
    };
  }, [])

  React.useEffect(() => {
    const audio = audioRef.current;
    const updateDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    audio.addEventListener("durationchange", updateDuration);
    return () => audio.removeEventListener("durationchange", updateDuration);
  }, [])

  const onSongEnded = useEffectEvent(() => {
    if (props.wpePaused) return;
    if (props.replay || (props.hasQueue && !skipButton(false))) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => setUserPaused(true));
    } else if (!props.hasQueue) {
      setUserPaused(true);
    }
  });

  React.useEffect(() => {
    const audio = audioRef.current;
    audio.addEventListener("ended", onSongEnded);
    return () => audio.removeEventListener("ended", onSongEnded);
  // TODO: can probably remove after useEffectEvent is native
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const title = getSongTitle(props.song, props.titleDisplay);
  const paused = userPaused || props.wpePaused;

  return (
    <div className="player playback-dock" {...props.panelProps}>
      <p className="dock-title" style={{ fontSize: `${titleSize * props.textSize}rem` }}>{title}</p>
      <div className="dock-timeline">
        <span>{toReadableTime(trackProgress)}</span>
        <input
          type="range"
          step="any"
          min="0"
          value={trackProgress}
          max={duration}
          disabled={!duration}
          aria-label="播放进度"
          aria-valuetext={toReadableTime(trackProgress)}
          className="dock-range"
          style={{ "--range-fill": `${duration ? Math.min(100, (trackProgress / duration) * 100) : 0}%` }}
          onChange={(event) => onScrub(event.target.valueAsNumber)}
          onPointerDown={startScrub}
          onPointerUp={finishScrub}
          onPointerCancel={finishScrub}
          onLostPointerCapture={finishScrub}
          onClick={() => setUserPaused(false)}
          onKeyUp={() => setUserPaused(false)}
        />
        <span>{toReadableTime(duration)}</span>
      </div>
      <VolumeControl value={volumePercent} onChange={setVolumePercent} onNudge={adjustVolume}>
        {(volumeButtonProps) => (
          <>
            <ControlButton label="单曲循环" icon="repeat" aria-pressed={Boolean(props.replay)} onClick={onReplay} />
            <ControlButton label="降低音量" icon="volumeDown" {...volumeButtonProps(-10)} />
            <ControlButton label="上一首" icon="previous" onClick={prevButton} />
            <ControlButton
              primary
              label={paused ? "播放" : "暂停"}
              icon={paused ? "play" : "pause"}
              onClick={paused ? playButton : pauseButton}
            />
            <ControlButton label="下一首" icon="next" onClick={() => skipButton(true)} />
            <ControlButton label="提高音量" icon="volumeUp" {...volumeButtonProps(10)} />
            <ControlButton label="随机播放" icon="shuffle" aria-pressed={Boolean(props.shuffle)} onClick={shuffle} />
          </>
        )}
      </VolumeControl>
    </div>
  );
};

const TrackPreview = ({ song, titleDisplay, textSize, changeSong, hasQueue, shuffle, reShuffle }) => (
  <div className="player">
    <p className="playerText" style={{ fontSize: `${textSize}rem` }}>
      {getSongTitle(song, titleDisplay)}
    </p>
    <p>网页预览 · 歌曲播放关闭</p>
    <div className="preview-controls">
      <button type="button" onClick={() => changeSong(false)} disabled={!hasQueue}>
        上一首
      </button>
      <button type="button" onClick={() => reShuffle("shuffle", !shuffle)} aria-pressed={shuffle}>
        随机切换
      </button>
      <button type="button" onClick={() => changeSong(true)} disabled={!hasQueue}>
        下一首
      </button>
    </div>
  </div>
);

export default function Player({ preview, ...props }) {
  return preview ? <TrackPreview {...props} /> : <PlaybackPlayer {...props} />;
}
