"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a single 16:9 frame (1600x900 virtual coordinates) of the MiPinata.top
 * festive scroll film faithfully recreating Ravel's 5-act tactile choreography:
 * 0-3.5s: Cream pleated crepe-paper hills with crimson piñata sphere & trailing ribbon
 * 3.5-6.2s: Deep cobalt crepe-fringe waves (#0a2a9c) with pull-strings ("Cobalto.")
 * 6.2-9.2s: Warm ochre-butter confetti dunes (#7a4a00) with wrapped treats ("Sorpresa.")
 * 9.2-12.2s: Macro close-up of layered crepe fringes, pull-ribbons & balloons ("¡Tira!")
 * 12.2-15.0s: Wide celebration table reveal with organic arch & centerpiece piñata ("Una fiesta.")
 */
function renderPinataSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // 1. Cream pleated crepe-paper hills (0..5s)
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 140;

    // Background crepe hill
    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 510 + Math.sin((x - shiftX * 0.35) * 0.0044) * 62 + Math.cos(x * 0.009) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Foreground scalloped crepe-paper hill
    ctx.fillStyle = "#f4eae2";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y = 620 + Math.sin((x - shiftX * 0.65) * 0.0052 + 1.0) * 72;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Tactile horizontal crepe-paper fringe bands
    ctx.strokeStyle = "rgba(16, 13, 12, 0.11)";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 22) {
        const y = 685 + band * 52 + Math.sin((x - shiftX * 0.65) * 0.0052 + 1.0) * 46;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Cobalt Crepe-Fringe Wave Beat (#0a2a9c)
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveX = (t - 4.75) * 210;

    ctx.fillStyle = "#163ec2";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y =
        470 +
        Math.sin((x + waveX * 0.5) * 0.0068) * 88 +
        Math.sin((x - waveX * 0.3) * 0.018) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) {
      const y =
        575 +
        Math.cos((x + waveX * 0.85) * 0.0062) * 80 +
        Math.sin((x + waveX) * 0.015) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Hanging pull-string ribbons fluttering over the cobalt wave
    ctx.strokeStyle = "rgba(236, 224, 216, 0.36)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const rx = 240 + i * 165;
      ctx.beginPath();
      ctx.moveTo(rx, 540 + (i % 2) * 35);
      ctx.bezierCurveTo(
        rx + 28,
        625,
        rx - 28,
        710,
        rx + 18 * Math.sin(t * 2 + i),
        820
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Butter-Ochre Confetti & Candy Dunes (#7a4a00)
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const duneShift = (t - 7.3) * 175;

    ctx.fillStyle = "#d19b38";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 495 + Math.sin((x + duneShift * 0.45) * 0.0046) * 84;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y = 630 + Math.cos((x + duneShift * 0.72) * 0.0054) * 66;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Floating festive confetti diamonds & wrapped sweets
    for (let k = 0; k < 14; k++) {
      const cx = 150 + k * 102;
      const cy = 540 + Math.sin(t * 1.8 + k * 1.3) * 58 + (k % 3) * 44;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.7 + k);
      ctx.fillStyle = k % 3 === 0 ? "#c8101a" : k % 3 === 1 ? "#ece0d8" : "#f4c95d";
      ctx.fillRect(-10, -6, 20, 12);
      ctx.restore();
    }
    ctx.restore();
  }

  // 4. Travelling Crimson Piñata Sphere & Trailing Satin Ribbon (0..10.8s)
  const ballFade = 1 - seg(t, 10.2, 11.4);
  if (ballFade > 0.02) {
    ctx.save();
    ctx.globalAlpha = ballFade;
    const progress = clamp(t / 10.6, 0, 1);
    const bx = 260 + progress * 1060;
    const by =
      515 -
      Math.abs(Math.sin(progress * Math.PI * 3.1)) * 210 +
      Math.sin(progress * Math.PI * 2) * 45;
    const r = 64 - progress * 18;

    // Continuous trailing crimson piñata ribbon behind sphere
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 620);
    for (let x = 0; x <= bx; x += 28) {
      const p = x / Math.max(1, bx);
      const ry =
        620 * (1 - p) +
        by * p +
        Math.sin(p * Math.PI * 5 - t * 1.4) * (34 * (1 - p * 0.4));
      ctx.lineTo(x, ry);
    }
    ctx.stroke();

    // Ground soft shadow
    ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
    ctx.beginPath();
    ctx.ellipse(bx, 745, r * 0.9, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fringed crimson piñata sphere
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(t * 2.2);
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Layered dark-red crepe-paper texture rings
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 4;
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.arc(0, s * (r * 0.28), r * 0.88, -0.85, 0.85);
      ctx.stroke();
    }

    // Golden festive star center emblem
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const ang = (p * Math.PI) / 5 - Math.PI / 2;
      const rad = p % 2 === 0 ? r * 0.34 : r * 0.15;
      if (p === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // 5. Pullback & Macro Layered Banding (8.2..11.4s -> "!Tira!")
  if (pPullback > 0.01 && pReveal < 0.96) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal);
    const bandY = 180 + (1 - pPullback) * 140;
    const bandH = 145;
    const bandColors = ["#f3e8e0", "#0a2a9c", "#d19b38", "#c8101a"];
    bandColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, bandY + i * bandH, W, bandH + 2);
      // Fringe cuts
      ctx.strokeStyle = "rgba(16,13,12,0.18)";
      ctx.lineWidth = 2;
      for (let fx = 0; fx < W; fx += 26) {
        ctx.beginPath();
        ctx.moveTo(fx, bandY + i * bandH + bandH - 34);
        ctx.lineTo(fx, bandY + i * bandH + bandH);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  // 6. Final Celebration Reveal (11.1..15.0s -> "Una" / "fiesta.")
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;
    const scale = 0.78 + pReveal * 0.22;
    ctx.translate(W / 2, H / 2 + 24);
    ctx.scale(scale, scale);

    // Organic Balloon Arch behind the centerpiece piñata
    const archBalloons: [number, number, number, string][] = [
      [-330, 140, 54, "#0a2a9c"],
      [-310, 50, 66, "#ece0d8"],
      [-265, -45, 58, "#d19b38"],
      [-195, -125, 68, "#c8101a"],
      [-100, -170, 56, "#f4eae2"],
      [0, -185, 70, "#0a2a9c"],
      [105, -168, 56, "#d19b38"],
      [198, -120, 66, "#c8101a"],
      [270, -40, 58, "#f4eae2"],
      [315, 55, 64, "#0a2a9c"],
      [330, 145, 52, "#d19b38"],
      [-280, 100, 34, "#c8101a"],
      [-145, -140, 36, "#7a4a00"],
      [148, -138, 38, "#ece0d8"],
      [285, 105, 34, "#c8101a"],
    ];
    for (const [bx, by, br, col] of archBalloons) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(16,13,12,0.14)";
      ctx.lineWidth = 3;
      ctx.stroke();
      // Subtle specular highlight
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.ellipse(bx - br * 0.3, by - br * 0.32, br * 0.22, br * 0.13, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hanging cord from top center
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -390);
    ctx.lineTo(0, -90);
    ctx.stroke();

    // Centerpiece 7-Point Star Piñata (banded with cream, cobalt, ochre & crimson)
    ctx.save();
    ctx.translate(0, 10);
    // Star points
    const pts = 5;
    for (let i = 0; i < pts; i++) {
      const ang = (i * Math.PI * 2) / pts - Math.PI / 2;
      const tipX = Math.cos(ang) * 165;
      const tipY = Math.sin(ang) * 165;
      const leftX = Math.cos(ang - 0.35) * 76;
      const leftY = Math.sin(ang - 0.35) * 76;
      const rightX = Math.cos(ang + 0.35) * 76;
      const rightY = Math.sin(ang + 0.35) * 76;
      ctx.fillStyle = i % 3 === 0 ? "#c8101a" : i % 3 === 1 ? "#0a2a9c" : "#d19b38";
      ctx.beginPath();
      ctx.moveTo(leftX, leftY);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(rightX, rightY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#100d0c";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
    // Center core drum with landscape stripes
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#f4eae2";
    ctx.fillRect(-90, -90, 180, 62);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-90, -28, 180, 58);
    ctx.fillStyle = "#d19b38";
    ctx.fillRect(-90, 30, 180, 62);
    ctx.restore();
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.stroke();

    // Pull-string ribbons dangling from bottom of centerpiece
    const ribbonCols = ["#c8101a", "#0a2a9c", "#7a4a00", "#c8101a", "#100d0c"];
    ribbonCols.forEach((rc, i) => {
      const rx = -48 + i * 24;
      ctx.strokeStyle = rc;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rx, 84);
      ctx.quadraticCurveTo(rx + (i - 2) * 10, 150, rx + (i - 2) * 6, 215);
      ctx.stroke();
    });
    ctx.restore();

    // Candy bar table base at bottom
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(-350, 232, 700, 18);
    ctx.fillStyle = "#f4eae2";
    ctx.fillRect(-320, 250, 640, 140);
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 4;
    ctx.strokeRect(-320, 250, 640, 140);

    // Continuous crimson ribbon exiting right toward the rail/showcase
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 215);
    ctx.bezierCurveTo(180, 225, 420, 175, W / 2, 230);
    ctx.stroke();

    ctx.restore();
  }
}

interface SaySpec {
  id: string;
  timings: [number, number, number, number];
}

const SAY_SPECS: SaySpec[] = [
  { id: "s0", timings: [-1, -0.5, 0.3, 0.55] },
  { id: "s1", timings: [1.4, 1.65, 2.05, 2.25] },
  { id: "s2", timings: [2.85, 3.1, 3.55, 3.75] },
  { id: "s3", timings: [4.2, 4.32, 4.55, 4.68] },
  { id: "s4", timings: [5.15, 5.5, 9, 10] },
];

export default function RavelPinataScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const discRef = useRef<HTMLDivElement | null>(null);
  const sayRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtualCanvas = document.createElement("canvas");
    virtualCanvas.width = 1600;
    virtualCanvas.height = 900;
    const vCtx = virtualCanvas.getContext("2d");
    if (!vCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = Math.max(1, window.innerHeight);
    let cssW = window.innerWidth;
    let cssH = window.innerHeight;
    let isMobileLayout = false;
    let s = 0;
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!canvas) return;
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      stageHeight = Math.max(1, cssH);
      isMobileLayout = cssW <= 760 || (cssH > cssW && cssW <= 900);
      const maxDpr = isMobileLayout ? 2 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      lastDrawnS = -999;
    }

    function drawFrame(t: number) {
      if (!ctx || !vCtx || !canvas) return;
      renderPinataSceneToVirtual(vCtx, t);

      const cw = canvas.width;
      const ch = canvas.height;
      const frameIdx = clamp(Math.round(t * 24), 0, 360);
      const sky = getSkyColor(frameIdx);

      if (isMobileLayout) {
        const z = evalZoom(t);
        const pan = evalPan(t);
        const drawnW = cw / z;
        const drawnH = drawnW * (900 / 1600);
        const x = clamp(cw / 2 - pan * drawnW, cw - drawnW, 0);
        const y = ch - drawnH;

        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(virtualCanvas, x, y, drawnW, drawnH);

        const gradH = drawnH * 0.13;
        const grad = ctx.createLinearGradient(0, y, 0, y + gradH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, "rgba(236, 224, 216, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, y - 2, cw, gradH + 4);
      } else {
        const aspectSrc = 1600 / 900;
        const aspectDst = cw / ch;
        let dw = cw;
        let dh = ch;
        let dx = 0;
        let dy = 0;
        if (aspectDst > aspectSrc) {
          dh = cw / aspectSrc;
          dy = (ch - dh) / 2;
        } else {
          dw = ch * aspectSrc;
          dx = (cw - dw) / 2;
        }
        ctx.fillStyle = "#e0d4ce";
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(virtualCanvas, dx, dy, dw, dh);
      }
    }

    function updateOverlays(curS: number) {
      for (const spec of SAY_SPECS) {
        const el = sayRefs.current[spec.id];
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = spec.timings;
        const visible = curS >= inFrom && curS <= outTo + 0.05;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(curS, inFrom + gap, inTo + gap));
          const b = seg(curS, outFrom, outTo);
          const ty = (1 - a - b * b) * 112;
          span.style.transform = `translate3d(0, ${ty.toFixed(2)}%, 0)`;
        });

        const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
        fades.forEach((btn) => {
          const a = easeOutCubic(seg(curS, inFrom + 0.12, inTo + 0.12));
          const b = seg(curS, outFrom, outTo);
          btn.style.opacity = `${clamp(a * (1 - b), 0, 1).toFixed(3)}`;
        });
      }
    }

    function updateRail(curS: number) {
      const rail = railRef.current;
      const disc = discRef.current;
      if (!rail || !disc) return;
      const p = clamp(curS / 6, 0, 1);
      const railH = Math.max(0, rail.clientHeight - 22);
      disc.style.transform = `translate3d(0, ${(p * railH).toFixed(1)}px, 0) rotate(${(
        p * 900
      ).toFixed(1)}deg)`;
      rail.style.opacity = curS > 6.3 ? "0" : "1";
    }

    function tick(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) {
          s = goal;
        } else {
          s += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (Math.abs(s - lastDrawnS) > 0.0002) {
        lastDrawnS = s;
        window.dispatchEvent(new CustomEvent("mipinata-film-scroll", { detail: { s } }));
        updateRail(s);
        if (s <= 7.1) {
          let t = evalFilmTime(clamp(s, 0, 6));
          if (reducedMotion) {
            if (s < 0.9) t = 0;
            else if (s < 2.5) t = 5.04;
            else if (s < 4.0) t = 7.62;
            else if (s < 5.0) t = 11.0;
            else t = 15.0;
          }
          drawFrame(t);
          updateOverlays(s);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    drawFrame(0);
    updateOverlays(0);
    updateRail(0);
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Progress Rail with Rotating Crimson Piñata Sphere */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={discRef} className="ravel-rail-disc">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path
              d="M4 9 C9 6, 15 6, 20 9 M3 12.5 C9 10, 15 10, 21 12.5 M4 16 C9 13.5, 15 13.5, 20 16 M8 3.5 C6 9, 6 15, 8 20.5 M16 3.5 C18 9, 18 15, 16 20.5"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll-Scrubbed Festive Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Una piñata artesanal carmesí recorre colinas de papel crepé crema, olas azul cobalto y dunas de confeti dorado hasta revelar la mesa completa de cumpleaños infantil"
          />

          {/* s0: Opening Headline */}
          <div
            ref={(el) => {
              sayRefs.current.s0 = el;
            }}
            id="s0"
            className="ravel-say"
          >
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza con</span>
                </span>
                <span className="ln">
                  <span>una cinta.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em" }}>
                <span className="ln">
                  <span>Piñatas, dulces y fiestas infantiles sin improvisar.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt Beat */}
          <div
            ref={(el) => {
              sayRefs.current.s1 = el;
            }}
            id="s1"
            className="ravel-say"
          >
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Piñatas firmes y arcos que aguantan toda la tarde.</span>
                </span>
              </p>
              <div data-fade="">
                <a href="#pinata-estrella" className="more">
                  Ver piñatas estrella
                </a>
              </div>
            </div>
          </div>

          {/* s2: Ochre / Sorpresa Beat */}
          <div
            ref={(el) => {
              sayRefs.current.s2 = el;
            }}
            id="s2"
            className="ravel-say"
          >
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Sorpresa.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Dulces y juguetes seguros para cada edad.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Macro Pull Beat */}
          <div
            ref={(el) => {
              sayRefs.current.s3 = el;
            }}
            id="s3"
            className="ravel-say"
          >
            <div
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.9,
              }}
            >
              <span className="ln">
                <span>¡Tira!</span>
              </span>
            </div>
          </div>

          {/* s4: Final Celebration Reveal */}
          <div
            ref={(el) => {
              sayRefs.current.s4 = el;
            }}
            id="s4"
            className="ravel-say"
          >
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Una</span>
              </span>
              <span className="ln">
                <span>fiesta.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute"
              style={{
                left: "var(--pad)",
                bottom: "36px",
                maxWidth: "12em",
              }}
            >
              <span className="ln">
                <span>Todo calculado antes del primer invitado.</span>
              </span>
            </p>

            <div
              data-fade=""
              className="ravel-say-s4-btn absolute"
              style={{
                right: "calc(var(--pad) + 36px)",
                bottom: "32px",
              }}
            >
              <a href="#calculadora" className="btn">
                Calcular mi fiesta
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
