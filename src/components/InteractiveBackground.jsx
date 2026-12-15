import React, { useEffect, useRef } from 'react';

export default function InteractiveBackground() {
  const canvasRef = useRef(null);
  const atmosphereRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: -1000, y: -1000 };
    let particles = [];
    let frameId;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const frameInterval = mobile ? 1000 / 30 : 1000 / 45;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const particleCount = mobile ? 20 : 38;
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        radius: Math.random() * 1.5 + 0.5
      }));
    };

    const draw = (timestamp = 0) => {
      if (!reducedMotion && timestamp - lastFrame < frameInterval) {
        frameId = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = timestamp;
      context.clearRect(0, 0, width, height);
      particles.forEach((particle, index) => {
        const dx = pointer.x - particle.x;
        const dy = pointer.y - particle.y;
        const distanceToPointer = Math.hypot(dx, dy);
        if (!reducedMotion && distanceToPointer < 130 && distanceToPointer > 0) {
          particle.x -= (dx / distanceToPointer) * 0.12;
          particle.y -= (dy / distanceToPointer) * 0.12;
        }
        if (!reducedMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < 0 || particle.x > width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > height) particle.vy *= -1;
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = 'rgba(148, 193, 255, 0.4)';
        context.fill();

        for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
          const next = particles[nextIndex];
          const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
          if (distance < 115) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(next.x, next.y);
            context.strokeStyle = `rgba(148, 193, 255, ${0.12 * (1 - distance / 115)})`;
            context.stroke();
          }
        }
      });
      if (!reducedMotion && !document.hidden) frameId = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      atmosphereRef.current?.style.setProperty('--pointer-x', `${event.clientX}px`);
      atmosphereRef.current?.style.setProperty('--pointer-y', `${event.clientY}px`);
    };
    const onResize = () => {
      resize();
      if (reducedMotion) draw();
    };
    const onVisibilityChange = () => {
      if (document.hidden) window.cancelAnimationFrame(frameId);
      else if (!reducedMotion) frameId = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <div ref={atmosphereRef} aria-hidden="true" className="interactive-atmosphere">
      <div className="interactive-grid" />
      <div className="interactive-binary" aria-hidden="true">
        <span>0101<br />1010<br />0011<br />1100<br />0110<br />1001<br />0010<br />1110</span>
        <span>1101<br />0010<br />1011<br />0100<br />1110<br />0001<br />1010<br />0111</span>
        <span>0011<br />1100<br />0101<br />1010<br />1001<br />0110<br />1101<br />0010</span>
        <span>1010<br />0110<br />1100<br />0011<br />0101<br />1110<br />0001<br />1001</span>
      </div>
      <div className="interactive-spotlight" />
      <div className="interactive-sunset" />
      <canvas ref={canvasRef} className="interactive-background" />
      <div className="interactive-rails"><i /><i /><i /><i /></div>
    </div>
  );
}
