import React from "react";

const channelSize = 64;
const frameListeners = new Set();
let hostListenerRegistered = false;

function subscribeToHostAudio(listener) {
  frameListeners.add(listener);
  if (!hostListenerRegistered) {
    window.wallpaperRegisterAudioListener((samples) => {
      frameListeners.forEach((draw) => draw(samples));
    });
    hostListenerRegistered = true;
  }
  return () => frameListeners.delete(listener);
}

export default function AudioVisualizer({ lineColor, panelProps }) {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    if (typeof window.wallpaperRegisterAudioListener !== "function") return;

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    const levels = new Float32Array(channelSize);
    let width = 0;
    let height = 0;
    let spacing = 0;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;

      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      context.lineWidth = Math.min(width / levels.length * .48, 8, height);
      spacing = (width - context.lineWidth) / (levels.length - 1);
      context.lineCap = "round";

      const gradient = context.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "rgba(248, 250, 255, .96)");
      gradient.addColorStop(.68, lineColor);
      gradient.addColorStop(1, lineColor);
      context.strokeStyle = gradient;
    };

    const draw = (samples) => {
      if (!width || !height || !samples || samples.length < 2 * channelSize) return;
      context.clearRect(0, 0, width, height);

      for (let bar = 0; bar < levels.length; bar += 1) {
        // Each bar represents the same frequency bin in both channels, bass first.
        const left = samples[bar];
        const right = samples[bar + channelSize];
        const peak = Math.max(
          0,
          Number.isFinite(left) ? left : 0,
          Number.isFinite(right) ? right : 0,
        );

        // Keep quiet bands readable with a gentler boost than a square-root curve.
        const target = Math.min(peak, 1) ** .65;
        levels[bar] += (target - levels[bar]) * (target > levels[bar] ? .62 : .24);
        if (levels[bar] < .015) continue;

        const radius = context.lineWidth / 2;
        const x = radius + bar * spacing;
        const barHeight = levels[bar] * (height - context.lineWidth) * .85;
        context.globalAlpha = Math.min(1, levels[bar] * 3.5);
        context.beginPath();
        context.moveTo(x, height - radius - barHeight);
        // The canvas edge clips the lower cap flush with the cover.
        context.lineTo(x, height + radius);
        context.stroke();
      }
      context.globalAlpha = 1;
    };

    resize();
    const unsubscribe = subscribeToHostAudio(draw);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    observer?.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      unsubscribe();
      observer?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [lineColor]);

  return <canvas ref={canvasRef} className="mainCanvas" aria-hidden="true" {...panelProps} />;
}
