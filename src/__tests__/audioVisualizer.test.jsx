import React from "react";
import { render } from "@testing-library/react";
import AudioVisualizer from "../components/AudioVisualizer";

test("draws merged stereo bins from bass to treble with one host subscription", () => {
  const gradient = { addColorStop: jest.fn() };
  const context = {
    setTransform: jest.fn(),
    createLinearGradient: jest.fn(() => gradient),
    clearRect: jest.fn(),
    beginPath: jest.fn(),
    moveTo: jest.fn(),
    lineTo: jest.fn(),
    stroke: jest.fn(),
  };
  const canvas = HTMLCanvasElement.prototype;
  const dimensions = [
    jest.spyOn(canvas, "clientWidth", "get").mockReturnValue(320),
    jest.spyOn(canvas, "clientHeight", "get").mockReturnValue(60),
  ];
  const getContext = jest.spyOn(canvas, "getContext").mockReturnValue(context);
  const originalRegister = window.wallpaperRegisterAudioListener;
  let frame;
  const register = jest.fn((callback) => { frame = callback; });
  window.wallpaperRegisterAudioListener = register;

  try {
    const color = "#a4cfe0";
    const view = render(<AudioVisualizer lineColor={color} />);
    expect(context.lineCap).toBe("round");
    expect(context.lineWidth).toBeCloseTo(2.4);
    expect(gradient.addColorStop).toHaveBeenCalledWith(.68, color);
    frame(new Float32Array(128));
    expect(context.stroke).not.toHaveBeenCalled();

    const samples = new Float32Array(128);
    samples[0] = .25;
    samples[64] = 1;
    samples[63] = .25;
    frame(samples);
    expect(context.stroke).toHaveBeenCalledTimes(2);
    const [bass, treble] = context.moveTo.mock.calls;
    expect(bass[0] - context.lineWidth / 2).toBeCloseTo(0);
    expect(treble[0] + context.lineWidth / 2).toBeCloseTo(320);
    const baseline = 60 - context.lineWidth / 2;
    const quietToFullHeight = (baseline - treble[1]) / (baseline - bass[1]);
    expect(quietToFullHeight).toBeGreaterThan(.39);
    expect(quietToFullHeight).toBeLessThan(.43);
    const lowerCap = 60 + context.lineWidth / 2;
    expect(context.lineTo.mock.calls).toEqual([[bass[0], lowerCap], [treble[0], lowerCap]]);

    context.moveTo.mockClear();
    frame(new Float32Array(128).fill(1));
    const barPositions = context.moveTo.mock.calls;
    expect(barPositions).toHaveLength(64);
    expect(barPositions[0][0] - context.lineWidth / 2).toBeCloseTo(0);
    expect(barPositions[63][0] + context.lineWidth / 2).toBeCloseTo(320);

    view.rerender(<AudioVisualizer lineColor="#edb2d0" />);
    expect(gradient.addColorStop).toHaveBeenCalledWith(.68, "#edb2d0");
    view.unmount();
    context.stroke.mockClear();
    frame(samples);
    expect(context.stroke).not.toHaveBeenCalled();

    const reopened = render(<AudioVisualizer lineColor={color} />);
    frame(samples);
    expect(context.stroke).toHaveBeenCalledTimes(2);
    expect(register).toHaveBeenCalledTimes(1);
    reopened.unmount();
  } finally {
    getContext.mockRestore();
    dimensions.forEach((mock) => mock.mockRestore());
    if (originalRegister === undefined) delete window.wallpaperRegisterAudioListener;
    else window.wallpaperRegisterAudioListener = originalRegister;
  }
});
