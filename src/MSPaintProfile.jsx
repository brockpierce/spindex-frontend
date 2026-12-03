import React, { useRef, useState, useEffect } from "react";

// ---- MS Paint palette (28 classic colors) ----
const PAL = ["#000000","#808080","#800000","#808000","#008000","#008080","#000080","#800080","#808040","#004040","#0080ff","#004080","#8000ff","#804000",
  "#ffffff","#c0c0c0","#ff0000","#ffff00","#00ff00","#00ffff","#0000ff","#ff00ff","#ffff80","#00ff80","#80ffff","#8080ff","#ff0080","#ff8040"];

const STAR = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 16 16"><path d="M8 1l1.9 4.3 4.7.4-3.6 3.1 1.1 4.6L8 11.1 3.9 13.5l1.1-4.6L1.4 5.7l4.7-.4z" fill="#ffe14d" stroke="#000" stroke-width="1" stroke-linejoin="round"/></svg>');
const HEART = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="18" viewBox="0 0 18 16"><path d="M9 15C9 15 1.5 10 1.5 5.2 1.5 2.8 3.3 1.5 5 1.5 6.8 1.5 8.3 3 9 4.2 9.7 3 11.2 1.5 13 1.5c1.7 0 3.5 1.3 3.5 3.7C16.5 10 9 15 9 15z" fill="#ff2d6a" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>');

// Hand-drawn square for the profile picture frame, traced from a real MS
// Paint doodle (0..100 box, stroke centre). Stretched to the avatar's size.
const HAND_SQUARE = "M5.2 3.3 L7.5 3.3 L9.7 3.3 L12.0 3.3 L14.3 3.3 L16.5 2.5 L18.8 1.8 L21.0 1.1 L23.3 0.8 L25.6 0.6 L27.8 0.4 L30.1 0.1 L32.4 -0.1 L34.6 -0.1 L36.9 -0.1 L39.1 -0.1 L41.4 -0.1 L43.7 0.1 L45.9 0.4 L48.2 0.4 L50.5 0.4 L52.7 0.4 L55.0 0.4 L57.2 0.4 L59.5 0.6 L61.8 0.8 L64.0 0.8 L66.3 1.3 L68.6 1.3 L70.8 1.3 L73.1 1.3 L75.3 1.8 L77.6 1.8 L79.9 1.8 L82.1 1.8 L84.4 2.1 L86.7 2.3 L88.9 2.3 L91.2 2.3 L93.4 2.3 L97.9 5.1 L98.1 7.5 L98.3 9.9 L98.3 12.3 L98.3 14.7 L98.3 17.1 L98.3 19.6 L98.3 22.0 L98.3 24.4 L98.3 26.8 L98.5 29.2 L99.2 31.6 L99.4 34.1 L100.1 36.5 L100.1 38.9 L100.1 41.3 L100.1 43.7 L100.1 46.1 L100.1 48.6 L100.1 51.0 L100.1 53.4 L100.1 55.8 L100.1 58.2 L100.1 60.6 L100.1 63.0 L100.1 65.5 L100.1 67.9 L99.7 70.3 L99.4 72.7 L99.2 75.1 L99.2 77.5 L99.2 80.0 L99.2 82.4 L99.2 84.8 L99.2 87.2 L98.8 89.6 L98.1 92.0 L97.4 94.4 L93.4 96.3 L91.2 96.3 L88.9 96.3 L86.7 96.3 L84.4 96.3 L82.1 96.3 L79.9 96.3 L77.6 96.3 L75.3 96.3 L73.1 96.3 L70.8 96.3 L68.6 96.7 L66.3 96.7 L64.0 96.7 L61.8 96.7 L59.5 97.0 L57.2 97.2 L55.0 97.5 L52.7 97.7 L50.5 98.2 L48.2 98.4 L45.9 98.9 L43.7 99.2 L41.4 99.6 L39.1 99.6 L36.9 99.9 L34.6 100.1 L32.4 100.1 L30.1 100.1 L27.8 100.1 L25.6 100.1 L23.3 100.1 L21.0 100.1 L18.8 99.6 L16.5 99.6 L14.3 99.6 L12.0 99.6 L9.7 99.6 L7.5 99.2 L5.2 98.4 L1.9 94.4 L2.4 92.0 L2.6 89.6 L2.6 87.2 L2.6 84.8 L2.6 82.4 L2.6 80.0 L2.6 77.5 L2.6 75.1 L2.6 72.7 L2.6 70.3 L2.6 67.9 L2.6 65.5 L2.6 63.0 L2.6 60.6 L2.6 58.2 L2.6 55.8 L2.6 53.4 L2.6 51.0 L2.6 48.6 L2.6 46.1 L2.6 43.7 L2.6 41.3 L2.6 38.9 L2.6 36.5 L2.6 34.1 L2.6 31.6 L2.6 29.2 L1.9 26.8 L1.7 24.4 L1.7 22.0 L1.7 19.6 L1.7 17.1 L1.2 14.7 L0.6 12.3 L0.1 9.9 L0.1 7.5 L0.6 5.1 Z";

// The same outline in 0..1 units (matching the frame's -3..103 viewBox), used
// to clip the profile picture so it fills right up to the hand-drawn line.
const HAND_SQUARE_UNIT = HAND_SQUARE.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
  (_, x, y) => `${((+x + 3) / 106).toFixed(4)} ${((+y + 3) / 106).toFixed(4)}`);

// Pixel-art "PRO" stamp for Pro members, in the profile's own colour (a 15x9
// pixel grid drawn at 2x so the pixels stay crisp).
function pixelInk(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return "#fff";
  const n = parseInt(m[1], 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.62 ? "#000" : "#fff";
}
function PixelPro({ color }) {
  const bg = color || "#d6006e";
  return (
    <svg aria-label="PRO" role="img" width="30" height="18" viewBox="0 0 15 9" shapeRendering="crispEdges" style={{ display: "inline-block", marginLeft: 8, verticalAlign: "middle" }}>
      <path d="M0 0h15v1h-15zM0 1h1v1h-1zM14 1h1v1h-1zM0 2h1v1h-1zM14 2h1v1h-1zM0 3h1v1h-1zM14 3h1v1h-1zM0 4h1v1h-1zM14 4h1v1h-1zM0 5h1v1h-1zM14 5h1v1h-1zM0 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM14 7h1v1h-1zM0 8h15v1h-15z" fill="#000" />
      <path d="M1 1h13v1h-13zM1 2h1v1h-1zM5 2h1v1h-1zM8 2h2v1h-2zM13 2h1v1h-1zM1 3h1v1h-1zM3 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM13 3h1v1h-1zM1 4h1v1h-1zM5 4h1v1h-1zM8 4h2v1h-2zM11 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM3 5h3v1h-3zM7 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM13 5h1v1h-1zM1 6h1v1h-1zM3 6h3v1h-3zM7 6h1v1h-1zM9 6h1v1h-1zM13 6h1v1h-1zM1 7h13v1h-13z" fill={bg} />
      <path d="M2 2h3v1h-3zM6 2h2v1h-2zM10 2h3v1h-3zM2 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM12 3h1v1h-1zM2 4h3v1h-3zM6 4h2v1h-2zM10 4h1v1h-1zM12 4h1v1h-1zM2 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM2 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h3v1h-3z" fill={pixelInk(bg)} />
    </svg>
  );
}

// Four versions of the hand-drawn square (as drawn, mirrored left-right,
// up-down, and both), so a row of framed covers doesn't look stamped.
const flipHand = (d, fx, fy) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
  (_, x, y) => `${fx ? (100 - +x).toFixed(1) : x} ${fy ? (100 - +y).toFixed(1) : y}`);
const toUnitHand = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
  (_, x, y) => `${((+x + 3) / 106).toFixed(4)} ${((+y + 3) / 106).toFixed(4)}`);
const HAND_VARIANTS = [flipHand(HAND_SQUARE, 0, 0), flipHand(HAND_SQUARE, 1, 0), flipHand(HAND_SQUARE, 0, 1), flipHand(HAND_SQUARE, 1, 1)];
const HAND_VARIANTS_UNIT = HAND_VARIANTS.map(toUnitHand);

// Clip shapes for HandFrame, rendered once per paint profile.
function HandFrameDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0 }}>
      <defs>
        {HAND_VARIANTS_UNIT.map((d, i) => (
          <clipPath key={i} id={`nb-hand-${i}`} clipPathUnits="objectBoundingBox"><path d={d} /></clipPath>
        ))}
      </defs>
    </svg>
  );
}

// An album cover inside the hand-drawn square: the picture is cut to the line
// (so no white shows where it wobbles) and the line is drawn on top.
function HandFrame({ variant = 0, stroke = 3, style, children }) {
  const v = ((variant % 4) + 4) % 4;
  return (
    <div style={{ position: "relative", ...style }}>
      <div className="nb-paint-avatar" style={{ width: "100%", height: "100%", display: "flex", overflow: "hidden", background: "#fff", clipPath: `url(#nb-hand-${v})`, WebkitClipPath: `url(#nb-hand-${v})` }}>
        {children}
      </div>
      <svg aria-hidden="true" viewBox="-3 -3 106 106" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
        <path d={HAND_VARIANTS[v]} fill="none" stroke="#000" strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

// bevel helpers
const raised = { border: "2px solid", borderColor: "#ffffff #404040 #404040 #ffffff", background: "#c0c0c0" };
const sunken = { border: "2px solid", borderColor: "#404040 #ffffff #ffffff #404040", background: "#fff" };

// ---- tool SVG icons ----
// pencil, spray, text and fill are pixel-art Paint icons (public domain set),
// rebuilt from the originals with their checkerboard/button backgrounds removed.
const ICONS = {
  pencil: <svg width="32" height="32" viewBox="3 3 16 16" shapeRendering="crispEdges"><path d="M11 3h3v1h-3zM10 4h1v1h-1zM14 4h1v1h-1zM10 5h1v1h-1zM14 5h1v1h-1zM9 6h2v1h-2zM13 6h1v1h-1zM9 7h1v1h-1zM11 7h3v1h-3zM8 8h1v1h-1zM12 8h1v1h-1zM8 9h1v1h-1zM11 9h2v1h-2zM7 10h1v1h-1zM11 10h1v1h-1zM7 11h1v1h-1zM10 11h2v1h-2zM6 12h1v1h-1zM10 12h1v1h-1zM6 13h2v1h-2zM9 13h2v1h-2zM6 14h4v1h-4zM6 15h3v1h-3zM6 16h2v1h-2zM6 17h1v1h-1z" fill="#000000"/><path d="M11 4h3v1h-3zM11 5h1v1h-1zM11 6h1v1h-1z" fill="#bc312a"/><path d="M12 5h2v1h-2zM12 6h1v1h-1zM10 8h1v1h-1zM9 9h1v1h-1zM8 10h1v1h-1zM9 11h1v1h-1zM8 12h1v1h-1z" fill="#ffffff"/><path d="M10 7h1v1h-1zM9 8h1v1h-1zM10 9h1v1h-1zM9 10h1v1h-1zM8 11h1v1h-1zM7 12h1v1h-1zM8 13h1v1h-1z" fill="#fdfd54"/><path d="M11 8h1v1h-1zM10 10h1v1h-1zM9 12h1v1h-1z" fill="#c1c0c0"/></svg>,
  spray: <svg width="32" height="32" viewBox="3 3 16 16" shapeRendering="crispEdges"><path d="M5 4h1v1h-1zM7 4h1v1h-1zM10 4h1v1h-1zM4 5h1v1h-1zM6 5h1v1h-1zM8 5h3v1h-3zM3 6h1v1h-1zM5 6h1v1h-1zM7 6h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1zM14 7h2v1h-2zM3 8h1v1h-1zM5 8h1v1h-1zM13 8h3v1h-3zM4 9h1v1h-1zM6 9h1v1h-1zM12 9h1v1h-1zM14 9h3v1h-3zM3 10h1v1h-1zM5 10h1v1h-1zM13 10h1v1h-1zM15 10h3v1h-3zM4 11h1v1h-1zM14 11h1v1h-1zM16 11h2v1h-2zM3 12h1v1h-1zM5 12h1v1h-1zM15 12h1v1h-1zM4 13h1v1h-1zM3 14h1v1h-1zM4 15h1v1h-1zM3 16h1v1h-1z" fill="#1301d0"/><path d="M11 5h3v1h-3zM9 6h2v1h-2zM13 6h2v1h-2zM9 7h1v1h-1zM12 7h2v1h-2zM9 8h1v1h-1zM11 8h2v1h-2zM16 8h1v1h-1zM9 9h3v1h-3zM13 9h1v1h-1zM17 9h1v1h-1zM10 10h3v1h-3zM14 10h1v1h-1zM18 10h1v1h-1zM11 11h3v1h-3zM15 11h1v1h-1zM18 11h1v1h-1zM12 12h3v1h-3zM16 12h2v1h-2zM13 13h4v1h-4zM14 14h2v1h-2z" fill="#000000"/><path d="M11 6h2v1h-2zM10 7h2v1h-2zM10 8h1v1h-1z" fill="#ffffff"/></svg>,
  text: <svg width="32" height="32" viewBox="3 3 16 16" shapeRendering="crispEdges"><path d="M10 5h1v1h-1zM9 6h3v1h-3zM9 7h3v1h-3zM9 8h4v1h-4zM8 9h1v1h-1zM10 9h3v1h-3zM8 10h1v1h-1zM10 10h4v1h-4zM7 11h1v1h-1zM11 11h3v1h-3zM7 12h1v1h-1zM11 12h4v1h-4zM7 13h8v1h-8zM6 14h1v1h-1zM12 14h4v1h-4zM6 15h1v1h-1zM13 15h3v1h-3zM4 16h4v1h-4zM11 16h7v1h-7z" fill="#000000"/></svg>,
  fill: <svg width="32" height="32" viewBox="3 3 16 16" shapeRendering="crispEdges"><path d="M11 4h2v1h-2zM10 5h1v1h-1zM12 5h1v1h-1zM5 6h3v1h-3zM9 6h1v1h-1zM13 6h2v1h-2zM4 7h3v1h-3zM8 7h1v1h-1zM12 7h1v1h-1zM15 7h1v1h-1zM3 8h3v1h-3zM7 8h1v1h-1zM14 8h3v1h-3zM3 9h2v1h-2zM6 9h1v1h-1zM13 9h5v1h-5zM3 10h2v1h-2zM6 10h2v1h-2zM9 10h1v1h-1zM12 10h5v1h-5zM18 10h1v1h-1zM3 11h3v1h-3zM8 11h1v1h-1zM11 11h5v1h-5zM18 11h1v1h-1zM3 12h3v1h-3zM8 12h1v1h-1zM10 12h5v1h-5zM17 12h1v1h-1zM3 13h3v1h-3zM9 13h5v1h-5zM16 13h1v1h-1zM3 14h3v1h-3zM10 14h3v1h-3zM15 14h1v1h-1zM4 15h2v1h-2zM11 15h1v1h-1zM14 15h1v1h-1zM4 16h2v1h-2zM12 16h2v1h-2zM5 17h1v1h-1z" fill="#000000"/><path d="M11 5h1v1h-1zM10 6h3v1h-3zM9 7h3v1h-3zM13 7h2v1h-2z" fill="#ffffff"/><path d="M7 7h1v1h-1zM6 8h1v1h-1zM5 9h1v1h-1zM5 10h1v1h-1z" fill="#bfbfbf"/><path d="M8 8h6v1h-6zM7 9h6v1h-6zM8 10h1v1h-1zM10 10h2v1h-2zM17 10h1v1h-1zM9 11h2v1h-2zM16 11h2v1h-2zM9 12h1v1h-1zM15 12h2v1h-2zM14 13h2v1h-2zM13 14h2v1h-2zM12 15h2v1h-2z" fill="#57bebc"/></svg>,
  bomb: <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges"><path d="M11 0h1v1h-1zM15 1h1v1h-1zM11 2h1v1h-1z" fill="#ff0000"/><path d="M13 0h1v1h-1zM12 1h1v1h-1zM13 2h1v1h-1z" fill="#ffff00"/><path d="M13 1h1v1h-1z" fill="#ff8000"/><path d="M10 2h1v1h-1zM9 3h1v1h-1zM5 6h6v1h-6zM3 7h10v1h-10zM2 8h2v1h-2zM6 8h8v1h-8zM2 9h1v1h-1zM5 9h9v1h-9zM1 10h2v1h-2zM4 10h11v1h-11zM1 11h14v1h-14zM1 12h14v1h-14zM2 13h12v1h-12zM2 14h12v1h-12zM4 15h8v1h-8z" fill="#000000"/><path d="M6 4h1v1h-1z" fill="#c0c0c0"/><path d="M7 4h3v1h-3zM6 5h4v1h-4z" fill="#808080"/><path d="M4 8h2v1h-2zM3 9h2v1h-2zM3 10h1v1h-1z" fill="#ffffff"/></svg>,
  lockClosed: <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges"><path d="M5 1h6v1h-6zM4 2h1v1h-1zM11 2h1v1h-1zM3 3h1v1h-1zM6 3h4v1h-4zM12 3h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM3 5h1v1h-1zM5 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM3 6h1v1h-1zM5 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM1 7h14v1h-14zM1 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM7 10h2v1h-2zM14 10h1v1h-1zM1 11h1v1h-1zM7 11h2v1h-2zM14 11h1v1h-1zM1 12h1v1h-1zM8 12h1v1h-1zM14 12h1v1h-1zM1 13h1v1h-1zM14 13h1v1h-1zM1 14h1v1h-1zM14 14h1v1h-1zM1 15h14v1h-14z" fill="#000000"/><path d="M5 2h6v1h-6zM4 3h2v1h-2zM10 3h2v1h-2zM4 4h1v1h-1zM11 4h1v1h-1zM4 5h1v1h-1zM11 5h1v1h-1zM4 6h1v1h-1zM11 6h1v1h-1z" fill="#a0a0a0"/><path d="M2 8h12v1h-12zM2 9h1v1h-1zM5 9h8v1h-8zM2 10h1v1h-1zM4 10h3v1h-3zM9 10h4v1h-4zM2 11h5v1h-5zM9 11h4v1h-4zM2 12h6v1h-6zM9 12h4v1h-4zM2 13h11v1h-11z" fill="#ffcc00"/><path d="M3 9h2v1h-2zM3 10h1v1h-1z" fill="#ffffff"/><path d="M13 9h1v1h-1zM13 10h1v1h-1zM13 11h1v1h-1zM13 12h1v1h-1zM13 13h1v1h-1zM2 14h12v1h-12z" fill="#c08000"/></svg>,
  lockOpen: <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges"><path d="M5 0h6v1h-6zM4 1h1v1h-1zM11 1h1v1h-1zM3 2h1v1h-1zM6 2h4v1h-4zM12 2h1v1h-1zM3 3h1v1h-1zM5 3h1v1h-1zM10 3h1v1h-1zM12 3h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM3 5h3v1h-3zM10 5h1v1h-1zM12 5h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM1 7h14v1h-14zM1 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM7 10h2v1h-2zM14 10h1v1h-1zM1 11h1v1h-1zM7 11h2v1h-2zM14 11h1v1h-1zM1 12h1v1h-1zM8 12h1v1h-1zM14 12h1v1h-1zM1 13h1v1h-1zM14 13h1v1h-1zM1 14h1v1h-1zM14 14h1v1h-1zM1 15h14v1h-14z" fill="#000000"/><path d="M5 1h6v1h-6zM4 2h2v1h-2zM10 2h2v1h-2zM4 3h1v1h-1zM11 3h1v1h-1zM4 4h1v1h-1zM11 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1z" fill="#a0a0a0"/><path d="M2 8h12v1h-12zM2 9h1v1h-1zM5 9h8v1h-8zM2 10h1v1h-1zM4 10h3v1h-3zM9 10h4v1h-4zM2 11h5v1h-5zM9 11h4v1h-4zM2 12h6v1h-6zM9 12h4v1h-4zM2 13h11v1h-11z" fill="#ffcc00"/><path d="M3 9h2v1h-2zM3 10h1v1h-1z" fill="#ffffff"/><path d="M13 9h1v1h-1zM13 10h1v1h-1zM13 11h1v1h-1zM13 12h1v1h-1zM13 13h1v1h-1zM2 14h12v1h-12z" fill="#c08000"/></svg>,
  gear: <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges"><path d="M6 1h4v1h-4zM6 2h1v1h-1zM9 2h1v1h-1zM2 3h2v1h-2zM5 3h1v1h-1zM10 3h1v1h-1zM12 3h2v1h-2zM2 4h1v1h-1zM4 4h2v1h-2zM10 4h2v1h-2zM13 4h1v1h-1zM3 5h1v1h-1zM12 5h1v1h-1zM1 6h3v1h-3zM7 6h2v1h-2zM12 6h3v1h-3zM1 7h1v1h-1zM6 7h1v1h-1zM9 7h1v1h-1zM14 7h1v1h-1zM1 8h1v1h-1zM6 8h1v1h-1zM9 8h1v1h-1zM14 8h1v1h-1zM1 9h3v1h-3zM7 9h2v1h-2zM12 9h3v1h-3zM3 10h1v1h-1zM12 10h1v1h-1zM2 11h1v1h-1zM4 11h2v1h-2zM10 11h2v1h-2zM13 11h1v1h-1zM2 12h2v1h-2zM5 12h1v1h-1zM10 12h1v1h-1zM12 12h2v1h-2zM6 13h1v1h-1zM9 13h1v1h-1zM6 14h4v1h-4z" fill="#000000"/><path d="M7 2h2v1h-2zM6 3h4v1h-4zM3 4h1v1h-1zM6 4h4v1h-4zM12 4h1v1h-1zM4 5h8v1h-8zM4 6h3v1h-3zM9 6h3v1h-3zM2 7h4v1h-4zM10 7h4v1h-4zM2 8h4v1h-4zM10 8h4v1h-4zM4 9h3v1h-3zM9 9h3v1h-3zM4 10h8v1h-8zM3 11h1v1h-1zM6 11h4v1h-4zM12 11h1v1h-1zM6 12h4v1h-4zM7 13h2v1h-2z" fill="#808080"/></svg>,
  save: <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges"><path d="M1 1h12v1h-12zM1 2h1v1h-1zM13 2h1v1h-1zM1 3h1v1h-1zM9 3h2v1h-2zM14 3h1v1h-1zM1 4h1v1h-1zM9 4h2v1h-2zM14 4h1v1h-1zM1 5h1v1h-1zM14 5h1v1h-1zM1 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM14 7h1v1h-1zM1 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM14 10h1v1h-1zM1 11h1v1h-1zM14 11h1v1h-1zM1 12h1v1h-1zM14 12h1v1h-1zM1 13h1v1h-1zM14 13h1v1h-1zM1 14h14v1h-14z" fill="#000000"/><path d="M2 2h2v1h-2zM12 2h1v1h-1zM2 3h2v1h-2zM12 3h2v1h-2zM2 4h2v1h-2zM12 4h2v1h-2zM2 5h2v1h-2zM12 5h2v1h-2zM2 6h12v1h-12zM2 7h12v1h-12zM2 8h1v1h-1zM13 8h1v1h-1zM2 9h1v1h-1zM13 9h1v1h-1zM2 10h1v1h-1zM13 10h1v1h-1zM2 11h1v1h-1zM13 11h1v1h-1zM2 12h1v1h-1zM13 12h1v1h-1zM2 13h1v1h-1zM13 13h1v1h-1z" fill="#000080"/><path d="M4 2h8v1h-8zM4 3h5v1h-5zM11 3h1v1h-1zM4 4h5v1h-5zM11 4h1v1h-1zM4 5h8v1h-8z" fill="#c0c0c0"/><path d="M3 8h10v1h-10zM3 9h1v1h-1zM12 9h1v1h-1zM3 10h10v1h-10zM3 11h1v1h-1zM12 11h1v1h-1zM3 12h10v1h-10zM3 13h10v1h-10z" fill="#ffffff"/><path d="M4 9h8v1h-8zM4 11h8v1h-8z" fill="#a0a0a0"/></svg>,
};

export default function MSPaintProfile({
  displayName, username, bio, avatarUrl, accentColor,
  stats, albums, reviews, isOwn, isMobile,
  initialDrawing, onSaveDrawing,
  onOpenSettings, onOpenAlbum, onOpenReview, onOpenUser,
  renderAvatar, renderAlbumCover, backButton, onStatClick, isPro = false, nameBadge = null,
  mixes = [], queued = [], onOpenMix, onShowAllReviews, onShowAllQueued, onNeedAlbum,
}) {
  const nameColor = accentColor || "#d6006e";
  // Load album details for covers we don't have yet (queued albums especially),
  // asking once per album, like the other themes do.
  const askedRef = useRef(new Set());
  useEffect(() => {
    if (!onNeedAlbum) return;
    const need = (id, album) => {
      if (!id || askedRef.current.has(id)) return;
      if (album && album.title && album.title !== "Unknown Album") return;
      askedRef.current.add(id); onNeedAlbum(id);
    };
    (albums || []).forEach((a) => a && need(a.id, a.album));
    (queued || []).forEach((a) => a && need(a.id, a.album));
    (reviews || []).forEach((r) => r && need(r.albumId, r.album));
  }, [albums, queued, reviews, onNeedAlbum]);
  const [tool, setTool] = useState("pencil");
  const [palOpen, setPalOpen] = useState(false); // the colour popup from the toolbar
  const [color, setColor] = useState("#ff0000"); // red: easy to spot
  const [locked, setLocked] = useState(true);
  const [confirmBomb, setConfirmBomb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const drawingRef = useRef(false);
  const lastRef = useRef(null);
  const lockedRef = useRef(locked);
  const toolRef = useRef(tool);
  const colorRef = useRef(color);
  useEffect(() => { lockedRef.current = locked; }, [locked]);
  useEffect(() => { toolRef.current = tool; }, [tool]);
  useEffect(() => { colorRef.current = color; }, [color]);

  // ---- canvas setup ----
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const wrap = c.parentElement;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctxRef.current = ctx;

    let loadedOnce = false;
    const resize = () => {
      const w = Math.round(wrap.clientWidth), h = Math.round(wrap.clientHeight);
      if (!w || !h || (c.width === w && c.height === h)) return;
      let prev = null;
      try { if (c.width && c.height) prev = ctx.getImageData(0, 0, c.width, c.height); } catch (e) {}
      c.width = w; c.height = h;
      if (prev) ctx.putImageData(prev, 0, 0);
      // load saved drawing once, after first sizing
      if (!loadedOnce && initialDrawing) {
        loadedOnce = true;
        const img = new Image();
        img.onload = () => { try { ctx.drawImage(img, 0, 0); } catch (e) {} };
        img.src = initialDrawing;
      }
    };
    resize();
    const t = setTimeout(resize, 400);
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const pos = (e) => {
      const r = c.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) };
    };
    const spray = (x, y) => {
      ctx.fillStyle = colorRef.current;
      for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, r = Math.random() * 13;
        ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.4, 1.4); }
    };
    const flood = (sx, sy, hex) => {
      const W = c.width, H = c.height; if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
      const image = ctx.getImageData(0, 0, W, H), d = image.data;
      const at = (x, y) => (y * W + x) * 4;
      const s = at(sx, sy);
      const tr = d[s], tg = d[s + 1], tb = d[s + 2], ta = d[s + 3];
      const n = parseInt(hex.slice(1), 16); const nr = (n >> 16) & 255, ng = (n >> 8) & 255, nb = n & 255;
      if (tr === nr && tg === ng && tb === nb && ta === 255) return;
      const match = (i) => d[i] === tr && d[i + 1] === tg && d[i + 2] === tb && d[i + 3] === ta;
      const stack = [[sx, sy]];
      while (stack.length) { const [x, y] = stack.pop(); const i = at(x, y);
        if (!match(i)) continue;
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb; d[i + 3] = 255;
        if (x > 0) stack.push([x - 1, y]); if (x < W - 1) stack.push([x + 1, y]);
        if (y > 0) stack.push([x, y - 1]); if (y < H - 1) stack.push([x, y + 1]); }
      ctx.putImageData(image, 0, 0);
    };

    const onDown = (e) => {
      if (lockedRef.current || !isOwn) return;
      const p = pos(e); const t2 = toolRef.current;
      if (t2 === "fill") { flood(Math.round(p.x), Math.round(p.y), colorRef.current); setDirty(true); return; }
      if (t2 === "text") { const s = window.prompt("Text:"); if (s) { ctx.fillStyle = colorRef.current;
        ctx.font = '28px "MSPain","Trebuchet MS",sans-serif'; ctx.textBaseline = "top"; ctx.fillText(s, p.x, p.y); setDirty(true); } return; }
      drawingRef.current = true; lastRef.current = p; c.setPointerCapture(e.pointerId); setDirty(true);
      if (t2 === "spray") spray(p.x, p.y);
      else { ctx.strokeStyle = colorRef.current; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.1, p.y + 0.1); ctx.stroke(); }
    };
    const onMove = (e) => {
      if (!drawingRef.current) return; const p = pos(e); const t2 = toolRef.current;
      if (t2 === "spray") spray(p.x, p.y);
      else { ctx.strokeStyle = colorRef.current; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(lastRef.current.x, lastRef.current.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
      lastRef.current = p;
    };
    const stop = () => { drawingRef.current = false; };
    c.addEventListener("pointerdown", onDown);
    c.addEventListener("pointermove", onMove);
    c.addEventListener("pointerup", stop);
    c.addEventListener("pointercancel", stop);
    return () => { clearTimeout(t); ro.disconnect();
      c.removeEventListener("pointerdown", onDown); c.removeEventListener("pointermove", onMove);
      c.removeEventListener("pointerup", stop); c.removeEventListener("pointercancel", stop); };
  }, [initialDrawing]);

  // Bomb: the drawing dissolves in a 4x4 ordered (Bayer) dither, chunky like
  // an old Paint dither, instead of an emoji flash. Instant with reduced motion.
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const doBomb = () => {
    if (lockedRef.current) { setConfirmBomb(false); return; }
    setConfirmBomb(false);
    setDirty(true);
    const c = canvasRef.current, ctx = ctxRef.current;
    if (!ctx || !c) return;
    const clearAll = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.restore(); };
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { clearAll(); return; }
    const S = Math.max(2, Math.round(4 * (window.devicePixelRatio || 1))); // block size in canvas pixels
    const cols = Math.ceil(c.width / S), rows = Math.ceil(c.height / S);
    const STEP_MS = 38;
    let step = 0, last = 0;
    const tick = (t) => {
      if (t - last >= STEP_MS) {
        last = t;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        for (let by = 0; by < rows; by++) {
          const row = (by & 3) * 4;
          for (let bx = 0; bx < cols; bx++) {
            if (BAYER[row + (bx & 3)] === step) ctx.clearRect(bx * S, by * S, S, S);
          }
        }
        ctx.restore();
        step++;
      }
      if (step < 16) requestAnimationFrame(tick); else clearAll();
    };
    requestAnimationFrame(tick);
  };

  const handleSave = () => {
    const c = canvasRef.current; if (!c || !onSaveDrawing) return;
    setSaving(true);
    try {
      const dataUrl = c.toDataURL("image/png");
      Promise.resolve(onSaveDrawing(dataUrl)).finally(() => { setSaving(false); setDirty(false); });
    } catch (e) { setSaving(false); }
  };

  const toolBtnStyle = (active, size) => ({
    width: size, height: size, cursor: "pointer", padding: 0,
    display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "inherit",
    border: "2px solid", borderColor: active ? "#404040 #ffffff #ffffff #404040" : "#ffffff #404040 #404040 #ffffff",
    background: active ? "#e8e8e8" : "#c0c0c0",
  });

  const toolName = { pencil: "Pencil", spray: "Airbrush", text: "Text", fill: "Fill With Color" }[tool];
  const statusMsg = !isOwn ? ("viewing @" + username) : (locked ? "Locked \u00b7 unlock to draw on the background" : (toolName + " \u00b7 draw on the background"));

  const btnSize = isMobile ? 40 : 38;

  // ---- tool button list ----
  const tools = [
    { key: "pencil", icon: ICONS.pencil, title: "Pencil", onClick: () => setTool("pencil"), active: tool === "pencil" },
    { key: "spray", icon: ICONS.spray, title: "Airbrush", onClick: () => setTool("spray"), active: tool === "spray" },
    { key: "text", icon: ICONS.text, title: "Text", onClick: () => setTool("text"), active: tool === "text" },
    { key: "fill", icon: ICONS.fill, title: "Fill With Color", onClick: () => setTool("fill"), active: tool === "fill" },
  ];

  const ToolButtons = () => (
    <>
      <button title="Colors" aria-label="Pick a color" aria-expanded={palOpen} onClick={() => setPalOpen((v) => !v)}
        style={{ ...toolBtnStyle(palOpen, btnSize), marginBottom: isMobile ? 0 : 4, marginRight: isMobile ? 4 : 0 }}>
        <span style={{ width: btnSize - 16, height: btnSize - 16, border: "2px solid", borderColor: "#404040 #ffffff #ffffff #404040", background: "#c0c0c0", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
          <span style={{ width: btnSize - 24, height: btnSize - 24, background: color, border: "1px solid #000", boxSizing: "border-box" }} />
        </span>
      </button>
      {tools.map((t) => (
        <button key={t.key} title={t.title} onClick={t.onClick} style={toolBtnStyle(t.active, btnSize)}>{t.icon}</button>
      ))}
      <div style={{ position: "relative", marginTop: isMobile ? 0 : 6, marginLeft: isMobile ? 4 : 0 }}>
        <button title="Bomb — erase everything" onClick={() => !locked && setConfirmBomb(true)}
          style={{ ...toolBtnStyle(false, btnSize), background: "#ffd6d6", borderColor: confirmBomb ? "#404040 #ffffff #ffffff #404040" : "#ffffff #404040 #404040 #ffffff" }}>{ICONS.bomb}</button>
        {confirmBomb && !isMobile && (
          <div style={{ position: "absolute", top: 40, left: 0, width: 172, zIndex: 20, background: "#ffffe1", border: "2px solid", borderColor: "#ffffff #404040 #404040 #ffffff", boxShadow: "3px 3px 0 rgba(0,0,0,.4)", padding: 10, display: "flex", flexDirection: "column", gap: 9 }}>
            <div style={{ fontSize: 16, color: "#000", lineHeight: 1.15 }}>are you sure? this will erase your art</div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={doBomb} style={{ flex: 1, cursor: "pointer", fontFamily: "inherit", fontSize: 14, color: "#000", padding: "5px 4px", border: "2px solid", borderColor: "#ffffff #404040 #404040 #ffffff", background: "#ffb3b3" }}>yes, blow it up</button>
              <button onClick={() => setConfirmBomb(false)} style={{ flex: 1, cursor: "pointer", fontFamily: "inherit", fontSize: 14, color: "#000", padding: "5px 4px", border: "2px solid", borderColor: "#ffffff #404040 #404040 #ffffff", background: "#c0c0c0" }}>cancel</button>
            </div>
          </div>
        )}
      </div>
      <button title={locked ? "Locked — click to unlock" : "Unlocked — click to lock"} onClick={() => setLocked((v) => !v)}
        style={{ ...toolBtnStyle(false, btnSize), marginTop: isMobile ? 0 : 6, marginLeft: isMobile ? 4 : 0, background: locked ? "#ffe9a8" : "#d3f0c4" }}>
        {locked ? ICONS.lockClosed : ICONS.lockOpen}
      </button>
      {isOwn && !locked && (
        <button title="Save drawing" onClick={handleSave} disabled={saving}
          style={{ ...toolBtnStyle(false, btnSize), marginTop: isMobile ? 0 : 6, marginLeft: isMobile ? 4 : 0, background: dirty ? "#c8e0ff" : "#c0c0c0" }}>
          {ICONS.save}
        </button>
      )}
    </>
  );

  // section bar
  const SectionBar = ({ children, stars }) => (
    <div style={{ background: "linear-gradient(90deg,#000080,#1084d0)", color: "#fff", fontSize: isMobile ? 19 : 20, textAlign: "center", padding: "5px 12px", boxShadow: "2px 2px 0 rgba(0,0,0,.35)", margin: "18px 0 14px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
      {stars && <img src={STAR} width="20" height="20" alt="" />}
      {children}
      {stars && <img src={STAR} width="20" height="20" alt="" />}
    </div>
  );

  const statChips = [
    { n: stats.followers, label: "followers", bg: "#ffd1dc" },
    { n: stats.following, label: "following", bg: "#d1ecff" },
    { n: stats.listened, label: "listened", bg: "#d9ffd1" },
    { n: stats.reviews, label: "reviews", bg: "#fff3c4" },
  ];

  return (
    <div style={{ background: "#008080", padding: isMobile ? 8 : 22, fontFamily: '"MSPain","Trebuchet MS",Tahoma,sans-serif', boxShadow: "0 0 0 100vmax #008080", clipPath: "inset(0 -100vmax)", overflowX: "hidden" }}>
      <HandFrameDefs />
      <div style={{ maxWidth: 1000, width: "100%", margin: "0 auto", border: isMobile ? "2px solid" : "3px solid", borderColor: "#ffffff #404040 #404040 #ffffff", background: "#c0c0c0", boxShadow: isMobile ? "2px 2px 0 rgba(0,0,0,.4)" : "3px 3px 0 rgba(0,0,0,.5)", boxSizing: "border-box", overflow: "hidden" }}>

        {/* title bar */}
        <div style={{ background: "linear-gradient(90deg,#000080,#1084d0)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "3px 5px", fontSize: 15 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ display: "inline-flex" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" shapeRendering="crispEdges"><rect x="1" y="4" width="9" height="7" fill="#fff" stroke="#000"/><rect x="3" y="1" width="4" height="3" fill="#c00060" stroke="#000"/></svg>
            </span>
            {username}.bmp{isMobile ? "" : " - Spindex Paint"}
          </span>
          <span style={{ display: "flex", gap: 4 }}>
            {["_", "\u25a1", "\u00d7"].map((s, i) => (
              <span key={i} style={{ ...raised, width: 18, height: 16, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#000", lineHeight: 1 }}>{s}</span>
            ))}
          </span>
        </div>

        {/* menu bar (desktop only) */}
        {!isMobile && (
          <div style={{ background: "#c0c0c0", display: "flex", gap: 14, padding: "3px 8px", fontSize: 14, borderBottom: "1px solid #808080" }}>
            {[["F", "ile"], ["E", "dit"], ["V", "iew"], ["I", "mage"], ["C", "olors"], ["H", "elp"]].map(([c, rest], i) => (
              <span key={i} style={{ color: "#000" }}><u>{c}</u>{rest}</span>
            ))}
          </div>
        )}

        {/* body: toolbar + canvas */}
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", background: "#c0c0c0", position: "relative" }}>
          {/* colour popup: opened from the colour square at the top of the toolbar */}
          {isOwn && palOpen && (
            <>
              <div onClick={() => setPalOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 29 }} />
              <div role="dialog" aria-label="Colors" style={{ position: "absolute", zIndex: 30, ...(isMobile ? { top: btnSize + 10, left: 5 } : { top: 5, left: btnSize + 14 }), ...raised, boxShadow: "3px 3px 0 rgba(0,0,0,.4)", padding: 6 }}>
                <div style={{ fontSize: 14, color: "#000", marginBottom: 5 }}>Colors</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 22px)", gap: 3 }}>
                  {PAL.map((hex) => (
                    <button key={hex} title={hex} aria-label={hex} onClick={() => { setColor(hex); setPalOpen(false); }}
                      style={{ width: 22, height: 22, background: hex, boxSizing: "border-box", cursor: "pointer", padding: 0, border: color.toLowerCase() === hex ? "3px solid #ff0080" : "1px solid #808080" }} />
                  ))}
                </div>
              </div>
            </>
          )}
          {/* toolbar (owner only — visitors see art read-only) */}
          {isOwn && (
          <div style={{ display: "flex", flexDirection: isMobile ? "row" : "column", gap: isMobile ? 4 : 6, padding: 5, background: "#c0c0c0", overflowX: isMobile ? "auto" : "visible", alignItems: "flex-start" }}>
            <ToolButtons />
          </div>
          )}

          {/* canvas + content */}
          <div style={{ flex: 1, position: "relative", minWidth: 0 }}>
            <div style={{ position: "relative", background: "#fff", ...sunken, minHeight: 400 }}>
              <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, zIndex: 0, cursor: locked ? "default" : "crosshair", touchAction: "none", width: "100%", height: "100%" }} />

              {/* profile content — pointer-events none, interactive children re-enable */}
              <div style={{ position: "relative", zIndex: 1, pointerEvents: "none", padding: isMobile ? "16px 14px" : "22px 26px" }}>
                {backButton && <div style={{ pointerEvents: "auto", marginBottom: 12 }}>{backButton}</div>}

                {/* header */}
                <div style={{ position: "relative", display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "center" : "flex-start", gap: isMobile ? 10 : 20, textAlign: isMobile ? "center" : "left" }}>
                  <div style={{ pointerEvents: "auto", position: "relative", width: isMobile ? 120 : 170, height: isMobile ? 120 : 170, flexShrink: 0 }}>
                    <svg aria-hidden="true" viewBox="-3 -3 106 106" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1, overflow: "visible" }}>
                      <defs><clipPath id="nb-hand-square" clipPathUnits="objectBoundingBox"><path d={HAND_SQUARE_UNIT} /></clipPath></defs>
                      <path d={HAND_SQUARE} fill="none" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    </svg>
                    <div className="nb-paint-avatar" style={{ width: "100%", height: "100%", clipPath: "url(#nb-hand-square)", WebkitClipPath: "url(#nb-hand-square)" }}>
                    {renderAvatar ? renderAvatar(isMobile ? 120 : 170) : (avatarUrl ? <img src={avatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "#0a3a8a" }} />)}
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: isMobile ? 40 : 52, color: nameColor, lineHeight: 1 }}>{displayName}{nameBadge}</div>
                    <div style={{ fontSize: 18, color: "#0000c0", marginTop: 4 }}>@{username}{isPro && <PixelPro color={nameColor} />}</div>
                    {bio && <div style={{ display: "inline-block", marginTop: 10, background: "#fff8b0", border: "2px solid #000", padding: "4px 10px", fontSize: 16, color: "#000", boxShadow: "2px 2px 0 rgba(0,0,0,.3)" }}>{bio}</div>}
                  </div>
                  {isOwn && onOpenSettings && (
                    isMobile ? (
                      <button onClick={onOpenSettings} title="settings" aria-label="settings" style={{ pointerEvents: "auto", position: "absolute", top: 0, right: 0, width: 38, height: 38, padding: 0, ...raised, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>{ICONS.gear}</button>
                    ) : (
                      <button onClick={onOpenSettings} style={{ pointerEvents: "auto", ...raised, cursor: "pointer", fontFamily: "inherit", fontSize: 15, padding: "4px 14px 4px 8px", display: "flex", alignItems: "center", gap: 6 }}><span style={{ display: "inline-flex", width: 24, height: 24 }}>{React.cloneElement(ICONS.gear, { width: 24, height: 24 })}</span> settings</button>
                    )
                  )}
                </div>

                {/* stats */}
                <div style={{ display: "flex", flexWrap: "nowrap", justifyContent: "center", gap: 6, marginTop: 18, maxWidth: "100%" }}>
                  {statChips.map((s, i) => (
                    <div key={i} onClick={() => onStatClick && onStatClick(s.label)} style={{ flex: isMobile ? "1 1 0" : "0 0 auto", minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: isMobile ? "8px 2px" : "10px 18px", background: s.bg, border: "2px solid #000", boxShadow: "2px 2px 0 rgba(0,0,0,.35)", pointerEvents: "auto", cursor: "pointer" }}>
                      <div style={{ fontSize: isMobile ? 30 : 34, lineHeight: 1.05, color: "#000" }}>{s.n}</div>
                      <div style={{ fontSize: isMobile ? "clamp(11px, 3.3vw, 13px)" : 15, color: "#000", whiteSpace: "nowrap" }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* top 3 albums */}
                <SectionBar stars>{displayName}'s top 3 albums</SectionBar>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: isMobile ? 10 : 14, maxWidth: "100%" }}>
                  {(albums || []).map((alb, i) => (
                    <div key={i} style={{ pointerEvents: "auto", cursor: "pointer" }} onClick={() => onOpenAlbum && onOpenAlbum(alb.id)}>
                      <HandFrame variant={i} stroke={3} style={{ aspectRatio: "1", minWidth: 0 }}>
                        {renderAlbumCover ? renderAlbumCover(alb) : (alb.src ? <img src={alb.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "#0a3a8a" }} />)}
                      </HandFrame>
                      <div style={{ fontSize: 15, color: "#0000c0", textAlign: "center", marginTop: 6 }}>{alb.title}</div>
                    </div>
                  ))}
                </div>

                {/* recent reviews */}
                <SectionBar>recent reviews</SectionBar>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {(reviews || []).map((r, i) => (
                    <div key={i} style={{ background: "#f4f4f4", border: "2px solid #808080", padding: 12, pointerEvents: "auto", cursor: "pointer" }} onClick={() => onOpenReview && onOpenReview(r)}>
                      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                        <div onClick={(e) => { if (onOpenAlbum && r.albumId) { e.stopPropagation(); onOpenAlbum(r.albumId); } }} style={{ flexShrink: 0 }}>
                        <HandFrame variant={i + 1} stroke={2.5} style={{ width: 84, height: 84, flexShrink: 0 }}>
                          {r.renderCover ? r.renderCover(84) : (r.src ? <img src={r.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "#0a3a8a" }} />)}
                        </HandFrame>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 22, color: nameColor }}>{r.score}/10</div>
                          <div style={{ fontSize: 16, color: "#000", fontWeight: 700 }}>{r.albumTitle}</div>
                          <div style={{ fontSize: 14, color: "#444" }}>{r.artist}</div>
                        </div>
                      </div>
                      {r.body && <div style={{ fontSize: 15, color: "#000", marginTop: 8, lineHeight: 1.4 }}>{r.body}</div>}
                      {r.favoriteTrack && <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 14, color: "#444" }}><img src={HEART} width="18" height="16" alt="" /> {r.favoriteTrack}</div>}
                    </div>
                  ))}
                  {(reviews || []).length === 0 && <div style={{ fontSize: 16, color: "#444", textAlign: "center", padding: "6px 0" }}>no reviews yet</div>}
                </div>
                {onShowAllReviews && (reviews || []).length > 0 && (
                  <div style={{ textAlign: "right", marginTop: 10 }}>
                    <span onClick={onShowAllReviews} style={{ pointerEvents: "auto", cursor: "pointer", color: "#0000c0", textDecoration: "underline", fontSize: 16 }}>see all reviews »</span>
                  </div>
                )}

                {/* mixes */}
                {(mixes || []).length > 0 && (
                  <>
                    <SectionBar>mixes</SectionBar>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: isMobile ? 10 : 14 }}>
                      {mixes.map((m, mi) => (
                        <div key={m.id} onClick={() => onOpenMix && onOpenMix(m.id)} style={{ pointerEvents: "auto", cursor: "pointer", textAlign: "center", minWidth: 0 }}>
                          <HandFrame variant={mi + 2} stroke={3} style={{ aspectRatio: "1" }}>
                            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>{m.cover}</div>
                          </HandFrame>
                          <div style={{ fontSize: 15, color: "#0000c0", marginTop: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.title}</div>
                          <div style={{ fontSize: 13, color: "#444" }}>{m.count} album{m.count === 1 ? "" : "s"}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* queued (want to listen) */}
                {(queued || []).length > 0 && (
                  <>
                    <SectionBar>queued</SectionBar>
                    <div style={{ display: "grid", gridTemplateColumns: `repeat(${isMobile ? 3 : 4},minmax(0,1fr))`, gap: isMobile ? 8 : 12 }}>
                      {queued.slice(0, 12).map((q, qi) => (
                        <div key={q.id} onClick={() => onOpenAlbum && onOpenAlbum(q.id)} style={{ pointerEvents: "auto", cursor: "pointer", minWidth: 0 }}>
                          <HandFrame variant={qi + 3} stroke={2.5} style={{ aspectRatio: "1" }}>
                            {renderAlbumCover ? renderAlbumCover(q) : <div style={{ width: "100%", height: "100%", background: "#0a3a8a" }} />}
                          </HandFrame>
                          <div style={{ fontSize: 13, color: "#0000c0", textAlign: "center", marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{q.title}</div>
                        </div>
                      ))}
                    </div>
                    {queued.length > 12 && onShowAllQueued && (
                      <div style={{ textAlign: "right", marginTop: 10 }}>
                        <span onClick={onShowAllQueued} style={{ pointerEvents: "auto", cursor: "pointer", color: "#0000c0", textDecoration: "underline", fontSize: 16 }}>show all queued ({queued.length}) »</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* status bar */}
        <div style={{ background: "#c0c0c0", padding: "3px 6px" }}>
          <div style={{ border: "1px solid", borderColor: "#808080 #ffffff #ffffff #808080", padding: "3px 8px", fontSize: 13, color: "#000" }}>{statusMsg}</div>
        </div>
      </div>

      {/* mobile bomb confirm modal */}
      {confirmBomb && isMobile && (
        <div onClick={() => setConfirmBomb(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.25)", zIndex: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 250, background: "#ffffe1", border: "2px solid", borderColor: "#ffffff #404040 #404040 #ffffff", boxShadow: "3px 3px 0 rgba(0,0,0,.4)", padding: 16, fontFamily: '"MSPain","Trebuchet MS",sans-serif' }}>
            <div style={{ fontSize: 16, color: "#000", marginBottom: 12, lineHeight: 1.2 }}>are you sure? this will erase your art</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={doBomb} style={{ flex: 1, cursor: "pointer", fontFamily: "inherit", fontSize: 15, padding: "8px 4px", border: "2px solid", borderColor: "#ffffff #404040 #404040 #ffffff", background: "#ffb3b3" }}>yes, blow it up</button>
              <button onClick={() => setConfirmBomb(false)} style={{ flex: 1, cursor: "pointer", fontFamily: "inherit", fontSize: 15, padding: "8px 4px", border: "2px solid", borderColor: "#ffffff #404040 #404040 #ffffff", background: "#c0c0c0" }}>cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
