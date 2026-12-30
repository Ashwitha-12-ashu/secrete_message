import { useMemo } from 'react';
import { motion } from 'framer-motion';

export function BackgroundCanvas({ intensity = 'default', accentGlow = null }) {
  const particles = useMemo(() => {
    const count = intensity === 'cinema' ? 22 : 14;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 37.3) % 100}%`,
      top: `${(i * 53.7) % 100}%`,
      size: 3 + (i % 5),
      duration: 8 + (i % 7) * 2.2,
      delay: (i % 9) * 0.65,
      opacity: 0.22 + (i % 4) * 0.08,
    }));
  }, [intensity]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-canvas" aria-hidden="true">
      {/* Soft luminous pearl-lavender wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            intensity === 'cinema'
              ? 'radial-gradient(ellipse 85% 60% at 50% 42%, rgba(237, 233, 254, 0.9) 0%, rgba(252, 245, 255, 0.8) 50%, #F7F5FF 100%)'
              : 'radial-gradient(ellipse 85% 55% at 50% -10%, rgba(221, 214, 254, 0.65) 0%, rgba(252, 231, 243, 0.28) 45%, #F7F5FF 82%)',
        }}
      />

      {/* Soft ambient pastel blobs */}
      <motion.div
        className="absolute -left-36 top-1/4 h-[480px] w-[480px] rounded-full blur-[110px]"
        style={{
          background: accentGlow || 'rgba(167, 139, 250, 0.26)',
        }}
        animate={{
          x: [0, 40, 0],
          y: [0, -28, 0],
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-36 bottom-0 h-[460px] w-[460px] rounded-full blur-[120px]"
        style={{
          background: 'rgba(244, 114, 182, 0.2)',
        }}
        animate={{
          x: [0, -42, 0],
          y: [0, -34, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Delicate floating translucent dots */}
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-violet-400"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
          }}
          animate={{
            y: [0, -24, 0],
            x: [0, p.id % 2 === 0 ? 10 : -10, 0],
            opacity: [p.opacity * 0.55, p.opacity * 1.25, p.opacity * 0.55],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
