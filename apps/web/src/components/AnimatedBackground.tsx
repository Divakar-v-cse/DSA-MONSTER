'use client';

import { useEffect, useRef } from 'react';

const GLYPHS = '01{}[]()<>;=+-*/const fn return if else for while class def O(n) log n DP BFS DFS hash map'.split('');

export function AnimatedBackground({ density = 1, className = '' }: { density?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let last = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const fontSize = 13;
    let columns: { x: number; y: number; speed: number; hue: string; length: number }[] = [];

    const palette = ['rgba(182,255,59,', 'rgba(57,230,210,', 'rgba(167,139,250,', 'rgba(237,245,247,'];

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(10, Math.floor((width / 46) * density));
      columns = Array.from({ length: count }, (_, i) => ({
        x: (i + 0.5) * (width / count) + (Math.random() - 0.5) * 18,
        y: Math.random() * height,
        speed: 14 + Math.random() * 34,
        hue: palette[i % palette.length],
        length: 3 + Math.floor(Math.random() * 6),
      }));
    };

    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      if (time - last < 45) return;
      const dt = Math.min(0.1, (time - last) / 1000);
      last = time;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      for (const col of columns) {
        col.y += col.speed * dt;
        if (col.y - col.length * fontSize > height) {
          col.y = -Math.random() * 100;
          col.speed = 14 + Math.random() * 34;
        }
        for (let k = 0; k < col.length; k++) {
          const y = col.y - k * fontSize;
          if (y < -20 || y > height + 20) continue;
          const ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          const alpha = k === 0 ? 0.5 : 0.24 * (1 - k / col.length);
          ctx.fillStyle = `${col.hue}${alpha.toFixed(3)})`;
          ctx.fillText(ch, col.x, y);
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [density]);

  return (
    <div className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`} aria-hidden>
      <div className="absolute inset-0 grid-bg grid-fade opacity-60" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-[0.55]" />
      <div className="absolute -left-40 top-[-10%] h-[520px] w-[520px] rounded-full bg-cyan/[0.07] blur-[120px] animate-drift" />
      <div className="absolute right-[-10%] top-[20%] h-[560px] w-[560px] rounded-full bg-purple/[0.08] blur-[130px] animate-drift [animation-delay:-6s]" />
      <div className="absolute bottom-[-15%] left-[30%] h-[480px] w-[480px] rounded-full bg-lime/[0.05] blur-[130px] animate-drift [animation-delay:-11s]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/30 to-transparent" />
    </div>
  );
}
