import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * Tilt3DCard — Hardware-accelerated Framer Motion 3D perspective card
 * Features rotateX/rotateY/translateZ depth and cursor-tracking iridescent glare.
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 8,
  onClick,
  active = false,
}) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), springConfig);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(nx - 0.5);
    mouseY.set(ny - 0.5);
    setGlarePos({ x: nx * 100, y: ny * 100, opacity: 0.24 });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setGlarePos((p) => ({ ...p, opacity: 0 }));
  };

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ translateZ: 12 }}
        whileTap={{ scale: 0.985 }}
        className={`relative h-full overflow-hidden transition-shadow duration-200 ${
          active ? 'ring-2 ring-rose-400/80 shadow-glow' : ''
        } ${className}`}
      >
        {/* Dynamic holographic cursor spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle 180px at ${glarePos.x}% ${glarePos.y}%, rgba(251, 113, 133, 0.35), rgba(168, 85, 247, 0.18) 45%, transparent 75%)`,
          }}
        />
        <div style={{ transform: 'translateZ(12px)' }} className="relative z-10 h-full">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
