import React, { useEffect, useRef } from 'react';

interface ConfettiParticle {
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  shape: 'circle' | 'square' | 'triangle';
  gravity: number;
  friction: number;
}

interface ConfettiCanvasProps {
  active: boolean;
  onClose: () => void;
}

export function ConfettiCanvas({ active, onClose }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    
    const resizeCanvas = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const colors = [
      '#2ecc71', // emerald
      '#3498db', // blue
      '#9b59b6', // amethyst
      '#f1c40f', // sun flower
      '#e74c3c', // red
      '#e67e22', // orange
      '#1abc9c', // turquoise
      '#ff4757', // pink
      '#34495e', // deep slate
      '#54e98a'  // light mint
    ];

    const shapes: ('circle' | 'square' | 'triangle')[] = ['circle', 'square', 'triangle'];
    const particles: ConfettiParticle[] = [];

    // Helper to request a particle from left or right side
    const createParticle = (side: 'left' | 'right'): ConfettiParticle => {
      const isLeft = side === 'left';
      return {
        x: isLeft ? 0 : window.innerWidth,
        y: window.innerHeight * 0.75,
        size: Math.random() * 10 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: (isLeft ? 1 : -1) * (Math.random() * 14 + 10),
        speedY: -(Math.random() * 18 + 14),
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        gravity: 0.35 + Math.random() * 0.15,
        friction: 0.97 + Math.random() * 0.015
      };
    };

    // Shoot 75 particles from left, 75 from right
    for (let i = 0; i < 75; i++) {
      particles.push(createParticle('left'));
      particles.push(createParticle('right'));
    }

    const startTime = Date.now();
    const duration = 3500; // 3.5 seconds

    const render = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const elapsed = Date.now() - startTime;
      if (elapsed > duration) {
        onClose();
        return;
      }

      let activeCount = 0;

      particles.forEach((p) => {
        if (p.opacity <= 0 || p.y > canvas.height + 20) return;

        activeCount++;

        // Physics computation
        p.speedY += p.gravity;
        p.speedX *= p.friction;
        p.x += p.speedX;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;
        
        // Start fading after 60% of time
        if (elapsed > duration * 0.6) {
          const fadeProgress = (elapsed - duration * 0.6) / (duration * 0.4);
          p.opacity = Math.max(0, 1 - fadeProgress);
        }

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;

        ctx.beginPath();
        if (p.shape === 'circle') {
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.shape === 'triangle') {
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size / 2, p.size / 2);
          ctx.lineTo(-p.size / 2, p.size / 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      });

      if (activeCount > 0) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        onClose();
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [active, onClose]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-[3000] w-full h-full ${active ? 'block' : 'hidden'}`}
    />
  );
}
