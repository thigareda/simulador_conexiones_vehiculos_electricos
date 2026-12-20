import React, { useEffect, useRef } from "react";
import type { ChannelConfig, TriggerConfig } from "./scopeTypes";

interface Props {
  channels: ChannelConfig[];
  waveforms: Record<number, number[]>;
  timeDivMs: number;
  zoom: number;
  panOffset: number;
  trigger: TriggerConfig;
  cursorEnabled: boolean;
  cursorX1: number;
  cursorX2: number;
  cursorY1: number;
  cursorY2: number;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

export const OscilloscopeDisplay: React.FC<Props> = ({
  channels,
  waveforms,
  timeDivMs,
  zoom,
  panOffset,
  trigger,
  cursorEnabled,
  cursorX1,
  cursorX2,
  cursorY1,
  cursorY2,
  onCanvasReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (onCanvasReady) onCanvasReady(canvasRef.current);
  }, [onCanvasReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const divsX = 10;
    const divsY = 8;
    const stepX = w / divsX;
    const stepY = h / divsY;

    // Fondo instrumento
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, w, h);

    // Retícula principal
    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= divsX; i++) {
      const x = Math.round(i * stepX) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let j = 0; j <= divsY; j++) {
      const y = Math.round(j * stepY) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Ejes centrales más marcados
    ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Nivel de Trigger
    const trigCh = channels.find((c) => c.id === trigger.channel);
    if (trigCh && trigCh.enabled) {
      const trigDivFromCenter = trigger.levelV / trigCh.voltDiv + trigCh.offsetDiv;
      const trigY = h / 2 - trigDivFromCenter * stepY;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(0, trigY);
      ctx.lineTo(w, trigY);
      ctx.stroke();
      ctx.fillStyle = "#f97316";
      ctx.font = "11px monospace";
      ctx.fillText(`T ${trigCh.label}: ${trigger.levelV.toFixed(1)}V`, 8, Math.max(14, trigY - 4));
      ctx.restore();
    }

    // Formas de onda de los 4 canales
    for (const ch of channels) {
      if (!ch.enabled) continue;
      const samples = waveforms[ch.id];
      if (!samples || samples.length < 2) continue;

      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      const startIdx = Math.max(0, Math.floor((panOffset / 100) * (samples.length - 1)));
      const visibleCount = Math.max(10, Math.floor(samples.length / Math.max(1, zoom)));
      const endIdx = Math.min(samples.length - 1, startIdx + visibleCount);

      for (let i = startIdx; i <= endIdx; i++) {
        const normX = (i - startIdx) / Math.max(1, endIdx - startIdx);
        const x = normX * w;
        const divsYVal = samples[i] / ch.voltDiv + ch.offsetDiv;
        const y = h / 2 - divsYVal * stepY;
        if (i === startIdx) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Etiqueta de canal en borde izquierdo
      const zeroY = h / 2 - ch.offsetDiv * stepY;
      ctx.fillStyle = ch.color;
      ctx.font = "bold 11px monospace";
      ctx.fillText(`${ch.label} ${ch.voltDiv}V/div`, 6, Math.max(12, Math.min(h - 6, zeroY - 4)));
    }

    // Cursores H/V
    if (cursorEnabled) {
      const x1 = (cursorX1 / 100) * w;
      const x2 = (cursorX2 / 100) * w;
      const y1 = (cursorY1 / 100) * h;
      const y2 = (cursorY2 / 100) * h;

      ctx.save();
      ctx.setLineDash([6, 3]);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      [x1, x2].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
      });
      ctx.strokeStyle = "#a78bfa";
      [y1, y2].forEach((cy) => {
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Escala horizontal
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText(`Time/Div: ${(timeDivMs / zoom).toFixed(3)} ms · 10×8 div`, w - 235, h - 8);
  }, [channels, waveforms, timeDivMs, zoom, panOffset, trigger, cursorEnabled, cursorX1, cursorX2, cursorY1, cursorY2]);

  return (
    <canvas
      ref={canvasRef}
      width={780}
      height={380}
      style={{
        width: "100%",
        height: "auto",
        borderRadius: "10px",
        border: "1px solid rgba(148,163,184,0.28)",
        display: "block",
      }}
    />
  );
};
