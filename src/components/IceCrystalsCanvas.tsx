import React, { useEffect, useRef } from 'react';

interface Crystal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
}

export const IceCrystalsCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 15 : 48;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const crystals: Crystal[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 0.35 + Math.random() * 0.8,
      size: 2.5 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    let mouseX = -9999;
    let mouseY = -9999;
    let scrollBoost = 0;
    let lastScrollY = window.scrollY;
    let inView = true;
    let rafId = 0;

    const resizeObserver = new ResizeObserver(() => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    });
    resizeObserver.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    const handleScroll = () => {
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(4.5, scrollBoost + delta * 0.03);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!inView) return;

      scrollBoost *= 0.94;
      ctx.clearRect(0, 0, width, height);

      for (const c of crystals) {
        // Mouse repel
        const dx = c.x - mouseX;
        const dy = c.y - mouseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 90 && dist > 1) {
          const force = (90 - dist) / 90;
          c.x += (dx / dist) * force * 2.4;
          c.y += (dy / dist) * force * 2.4;
        }

        c.x += c.vx;
        c.y += c.vy + scrollBoost * 0.45;
        c.rot += c.vRot;

        if (c.y > height + 12) {
          c.y = -10;
          c.x = Math.random() * width;
        }
        if (c.x < -12) c.x = width + 10;
        if (c.x > width + 12) c.x = -10;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = `rgba(220, 242, 255, ${c.alpha})`;
        ctx.beginPath();
        ctx.moveTo(0, -c.size);
        ctx.lineTo(c.size * 0.72, 0);
        ctx.lineTo(0, c.size);
        ctx.lineTo(-c.size * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-[5]"
      aria-hidden="true"
    />
  );
};
