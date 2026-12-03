import React from "react";
import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import Player from "../components/Player";

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
});

afterEach(() => jest.restoreAllMocks());

test("the volume slider restores and persists individual percentage points", () => {
  const audio = document.createElement("audio");
  jest.spyOn(audio, "pause").mockImplementation(() => {});
  localStorage.setItem("volume", "0.2");
  const props = {
    audioRef: { current: audio },
    song: { id: "song", name: "Song", audioPath: "song.mp3" },
    uiVolume: 0.5,
    textSize: 1,
    wpePaused: true,
  };
  const { unmount } = render(<Player {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "提高音量" }));
  const slider = screen.getByRole("slider", { name: "音量" });
  expect(slider.value).toBe("30");
  expect(slider.step).toBe("1");
  fireEvent.change(slider, { target: { value: "37" } });
  expect(screen.getByText("37%")).toBeTruthy();
  expect(audio.volume).toBe(0.37);
  expect(localStorage.getItem("volume")).toBe("0.37");
  unmount();

  render(<Player {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "提高音量" }));
  expect(screen.getByRole("slider", { name: "音量" }).value).toBe("47");
});

test("the progress slider seeks and follows playback within a second", () => {
  const audio = document.createElement("audio");
  jest.spyOn(audio, "pause").mockImplementation(() => {});
  jest.spyOn(audio, "duration", "get").mockReturnValue(90.7);
  render(<Player
    audioRef={{ current: audio }}
    song={{ id: "song", name: "Song", audioPath: "song.mp3" }}
    textSize={1}
    wpePaused
  />);
  const slider = screen.getByRole("slider", { name: "播放进度" });
  expect(slider.disabled).toBe(true);
  fireEvent.durationChange(audio);
  expect(slider.disabled).toBe(false);
  expect(slider.step).toBe("any");
  fireEvent.change(slider, { target: { value: "12.375" } });
  expect(audio.currentTime).toBe(12.375);
  expect(slider.value).toBe("12.375");

  audio.currentTime = 12.625;
  fireEvent.timeUpdate(audio);
  expect(slider.value).toBe("12.625");
  expect(slider.getAttribute("aria-valuetext")).toBe("0:12");

  slider.setPointerCapture = jest.fn();
  const pointerDown = createEvent.pointerDown(slider);
  Object.defineProperties(pointerDown, { button: { value: 0 }, pointerId: { value: 1 } });
  fireEvent(slider, pointerDown);
  fireEvent.change(slider, { target: { value: "43.25" } });
  fireEvent.change(slider, { target: { value: "48.125" } });
  audio.currentTime = 13;
  fireEvent.timeUpdate(audio);
  expect(slider.value).toBe("48.125");
  expect(audio.currentTime).toBe(13);

  const pointerUp = createEvent.pointerUp(slider);
  Object.defineProperty(pointerUp, "pointerId", { value: 1 });
  fireEvent(slider, pointerUp);
  expect(audio.currentTime).toBe(48.125);
});


test("the volume popover stays open during adjustment and closes after inactivity", () => {
  jest.useFakeTimers();
  const audio = document.createElement("audio");
  jest.spyOn(audio, "pause").mockImplementation(() => {});
  try {
    render(<Player
      audioRef={{ current: audio }}
      song={{ id: "song", name: "Song", audioPath: "song.mp3" }}
      textSize={1}
      uiVolume={0.5}
      wpePaused
    />);
    const trigger = screen.getByRole("button", { name: "提高音量" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("slider", { name: "音量" })).toBeNull();
    fireEvent.click(trigger);
    const slider = screen.getByRole("slider", { name: "音量" });
    const lower = screen.getByRole("button", { name: "降低音量" });
    fireEvent.click(lower);
    expect(lower.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    const down = createEvent.pointerDown(slider);
    Object.defineProperties(down, { button: { value: 0 }, pointerId: { value: 1 } });
    fireEvent(slider, down);
    act(() => jest.advanceTimersByTime(2600));
    expect(lower.getAttribute("aria-expanded")).toBe("true");
    const up = createEvent.pointerUp(slider);
    Object.defineProperty(up, "pointerId", { value: 1 });
    fireEvent(slider, up);
    act(() => jest.advanceTimersByTime(2000));
    fireEvent.change(slider, { target: { value: "42" } });
    act(() => jest.advanceTimersByTime(2000));
    expect(lower.getAttribute("aria-expanded")).toBe("true");
    act(() => jest.advanceTimersByTime(500));
    expect(lower.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("slider", { name: "音量" })).toBeNull();
    expect(audio.volume).toBe(0.42);
    fireEvent.click(lower);
    expect(screen.getByRole("slider", { name: "音量" }).value).toBe("32");
  } finally {
    jest.useRealTimers();
  }
});
