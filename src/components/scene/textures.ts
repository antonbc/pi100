import * as THREE from "three";

function rng(seed: number) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw a scene texture.");
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

export function makeWood(seed: number) {
  const random = rng(seed);
  return canvasTexture(256, 512, (ctx) => {
    ctx.fillStyle = "#6d5340";
    ctx.fillRect(0, 0, 256, 512);
    for (let x = 0; x < 256; x += 28) {
      const shade = 78 + random() * 55;
      ctx.fillStyle = `rgb(${shade + 28}, ${shade * 0.72}, ${shade * 0.48})`;
      ctx.fillRect(x, 0, 26, 512);
      ctx.strokeStyle = "rgba(40, 24, 12, 0.35)";
      ctx.strokeRect(x + 0.5, 0, 26, 512);
      for (let i = 0; i < 18; i += 1) {
        ctx.strokeStyle = `rgba(50, 30, 16, ${0.08 + random() * 0.2})`;
        ctx.beginPath();
        const gx = x + 2 + random() * 22;
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(gx + random() * 6 - 3, 160, gx + random() * 8 - 4, 320, gx + random() * 4 - 2, 512);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = `rgba(40, 50, 30, ${0.05 + random() * 0.12})`;
      ctx.fillRect(random() * 256, random() * 512, 8 + random() * 30, 4 + random() * 18);
    }
  });
}

export function makeCorrugated() {
  return canvasTexture(128, 64, (ctx) => {
    for (let y = 0; y < 64; y += 1) {
      const wave = Math.sin(y / 3.2) * 0.5 + 0.5;
      const shade = 92 + wave * 70;
      ctx.fillStyle = `rgb(${shade + 18}, ${shade + 8}, ${shade - 8})`;
      ctx.fillRect(0, y, 128, 1);
    }
    ctx.strokeStyle = "rgba(70, 48, 30, 0.35)";
    for (let y = 0; y < 64; y += 8) ctx.strokeRect(0, y, 128, 1);
  });
}

export function makeDirt() {
  const random = rng(11);
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#c2a57c";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i += 1) {
      const shade = 120 + random() * 80;
      ctx.fillStyle = `rgba(${shade}, ${shade * 0.78}, ${shade * 0.5}, ${0.25 + random() * 0.5})`;
      ctx.fillRect(random() * 256, random() * 256, 1 + random() * 3, 1 + random() * 2);
    }
    for (let i = 0; i < 30; i += 1) {
      ctx.fillStyle = `rgba(90, 70, 45, ${0.15 + random() * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(random() * 256, random() * 256, 6 + random() * 18, 3 + random() * 8, random(), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function makeSign() {
  return canvasTexture(512, 180, (ctx) => {
    ctx.fillStyle = "#6a382c";
    ctx.fillRect(0, 0, 512, 180);
    ctx.strokeStyle = "#e7d3b0";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 156);
    ctx.fillStyle = "#f4e6c8";
    ctx.font = "700 78px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SARI-SARI", 256, 96);
  });
}
