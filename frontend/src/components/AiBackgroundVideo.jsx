import React, { useEffect, useRef, useState } from 'react';

const VIDEO_SOURCES = [
  'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-11-large.mp4',
  'https://assets.mixkit.co/videos/preview/mixkit-modern-architecture-building-facade-30789-large.mp4',
];

const AiBackgroundVideo = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [paused, setPaused] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [videoLoaded, setVideoLoaded] = useState(false);

  // Sync HTML5 video play/pause
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (paused) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [paused]);

  // Self-contained 60fps AI neural/architectural motion canvas overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const nodes = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 97) % 100) / 100 * window.innerWidth,
      y: ((i * 53) % 100) / 100 * window.innerHeight,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.25 + (i % 5) * 0.12)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.2 + (i % 4) * 0.1)),
      r: 1.8 + (i % 3) * 0.9,
    }));

    let tick = 0;
    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle glowing ambient gradient waves
      const waveX = w * (0.5 + 0.25 * Math.sin(tick * 0.008));
      const waveY = h * (0.4 + 0.2 * Math.cos(tick * 0.006));
      const grad = ctx.createRadialGradient(waveX, waveY, 20, waveX, waveY, Math.max(w, h) * 0.6);
      grad.addColorStop(0, 'rgba(212, 175, 55, 0.16)');
      grad.addColorStop(0.5, 'rgba(29, 66, 130, 0.14)');
      grad.addColorStop(1, 'rgba(6, 20, 46, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Update and draw neural network / architectural grid nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!paused) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            const alpha = (1 - dist / 170) * 0.28;
            ctx.strokeStyle = `rgba(212, 175, 55, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = 'rgba(255, 224, 130, 0.72)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!paused) {
        tick += 1;
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [paused]);

  return (
    <>
      <div className={`ai-site-bg ${paused ? 'is-paused' : ''}`} aria-hidden="true">
        {/* Animated Fallback Architectural Backdrop */}
        <div className="ai-site-fallback-photo" />

        {/* Looping Real-Estate Architectural Motion Video */}
        <video
          ref={videoRef}
          className={`ai-site-video ${videoLoaded ? 'is-ready' : ''}`}
          autoPlay={!paused}
          muted
          loop
          playsInline
          onCanPlay={() => setVideoLoaded(true)}
        >
          {VIDEO_SOURCES.map((src) => (
            <source key={src} src={src} type="video/mp4" />
          ))}
        </video>

        {/* Real-time AI Neural Motion Canvas */}
        <canvas ref={canvasRef} className="ai-site-canvas" />

        {/* Theme-tinted Contrast Overlay */}
        <div className="ai-site-scrim" />
      </div>

      {/* Accessible Global Pause/Play Control (WCAG 2.2.2) */}
      <button
        type="button"
        className="btn btn-sm ai-bg-toggle-btn shadow"
        onClick={() => setPaused((p) => !p)}
      >
        <i className={`bi ${paused ? 'bi-play-circle-fill' : 'bi-pause-circle-fill'} text-gold me-1`} aria-hidden="true" />
        {paused ? 'Play BG Video' : 'Pause BG Video'}
      </button>
    </>
  );
};

export default AiBackgroundVideo;
