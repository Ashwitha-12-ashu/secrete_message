import { motion } from 'framer-motion';

/**
 * Layered, soft pearl-lavender animated envelope for the light theme.
 */
export function GlowingEnvelope({
  isOpen = false,
  isPaused = false,
  size = 'md',
  sealColor = '#9333ea',
  glowColor = 'rgba(139, 92, 246, 0.28)',
  className = '',
  children,
}) {
  const sizes = {
    sm: 'w-52 h-32 sm:w-56 sm:h-36',
    md: 'w-72 h-48 sm:w-80 sm:h-52',
    lg: 'w-[300px] h-[200px] sm:w-[400px] sm:h-[260px] lg:w-[460px] lg:h-[300px]',
  };

  return (
    <div className={`relative flex items-center justify-center perspective-1200 ${className}`}>
      <motion.div
        className="pointer-events-none absolute inset-0 -z-10 scale-125 rounded-full blur-[55px]"
        style={{ background: glowColor }}
        animate={
          isPaused
            ? {}
            : isOpen
            ? { opacity: [0.55, 0.95, 0.6], scale: [1.1, 1.38, 1.2] }
            : { opacity: [0.4, 0.72, 0.4], scale: [1.05, 1.18, 1.05] }
        }
        transition={{
          duration: isOpen ? 1.8 : 4.2,
          repeat: isOpen ? 0 : Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className={`relative ${sizes[size]} preserve-3d`}
        animate={
          isOpen
            ? { scale: [1, 1.03, 0.98], y: [0, -8, 12] }
            : isPaused
            ? {}
            : { y: [0, -9, 0] }
        }
        transition={
          isOpen
            ? { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
            : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* Envelope back */}
        <div
          className="absolute inset-0 rounded-2xl border border-violet-200/90 shadow-[0_26px_60px_-18px_rgba(76,29,149,0.22)]"
          style={{
            background: 'linear-gradient(160deg, #ede9fe 0%, #f5f3ff 60%, #fce7f3 100%)',
          }}
        />

        {/* Rising letter */}
        <motion.div
          className="absolute inset-x-4 bottom-3 top-3 rounded-xl border border-violet-100 bg-white shadow-sm"
          initial={false}
          animate={
            isOpen
              ? { y: '-48%', opacity: 1, scale: 0.96 }
              : { y: '6%', opacity: 0.35, scale: 0.94 }
          }
          transition={{ duration: 0.85, delay: isOpen ? 0.32 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            {children || (
              <div className="flex w-full flex-col items-center gap-2.5 opacity-45">
                <span className="h-1.5 w-2/5 rounded-full bg-violet-400" />
                <span className="h-1.5 w-3/4 rounded-full bg-violet-300" />
                <span className="h-1.5 w-2/3 rounded-full bg-pink-300" />
              </div>
            )}
          </div>
        </motion.div>

        {/* Triangular pocket folds */}
        <svg
          viewBox="0 0 400 260"
          className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="envLeftL" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#ede9fe" />
            </linearGradient>
            <linearGradient id="envRightL" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f3e8ff" />
            </linearGradient>
            <linearGradient id="envBottomL" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#faf5ff" />
              <stop offset="100%" stopColor="#e9d5ff" />
            </linearGradient>
          </defs>
          <polygon points="0,0 200,138 0,260" fill="url(#envLeftL)" />
          <polygon points="400,0 200,138 400,260" fill="url(#envRightL)" />
          <polygon points="0,260 200,124 400,260" fill="url(#envBottomL)" />
          <line x1="0" y1="260" x2="200" y2="124" stroke="rgba(124,58,237,0.18)" strokeWidth="1.2" />
          <line x1="400" y1="260" x2="200" y2="124" stroke="rgba(124,58,237,0.18)" strokeWidth="1.2" />
        </svg>

        {/* Top animated 3D flap */}
        <motion.div
          className="absolute inset-x-0 top-0 h-[56%] origin-top preserve-3d"
          initial={false}
          animate={{ rotateX: isOpen ? 172 : 0 }}
          transition={{ duration: 0.72, ease: [0.34, 1.25, 0.64, 1] }}
          style={{ zIndex: isOpen ? 0 : 20 }}
        >
          <svg
            viewBox="0 0 400 146"
            className="h-full w-full drop-shadow-[0_10px_18px_rgba(76,29,149,0.12)]"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="envFlapL" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#ddd6fe" />
                <stop offset="100%" stopColor="#f5f3ff" />
              </linearGradient>
            </defs>
            <polygon points="0,0 400,0 200,144" fill="url(#envFlapL)" />
            <polyline
              points="0,0 200,144 400,0"
              fill="none"
              stroke="rgba(124,58,237,0.28)"
              strokeWidth="1.4"
            />
          </svg>
        </motion.div>

        {/* Wax Seal */}
        <motion.div
          className="absolute left-1/2 top-[48%] z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white shadow-[0_8px_24px_rgba(147,51,234,0.38)] sm:h-14 sm:w-14"
          style={{
            background: `radial-gradient(circle at 32% 30%, #f9a8d4 0%, ${sealColor} 58%, #581c87 100%)`,
          }}
          initial={false}
          animate={
            isOpen
              ? { scale: [1, 1.25, 0], opacity: [1, 0.8, 0], rotate: [0, 18] }
              : { scale: [1, 1.06, 1], opacity: 1, rotate: 0 }
          }
          transition={
            isOpen
              ? { duration: 0.45, ease: 'easeOut' }
              : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <span className="font-display text-sm font-semibold italic text-white sm:text-base">
            S
          </span>
        </motion.div>

        <div className="pointer-events-none absolute inset-0 z-10 rounded-2xl border border-violet-200/80" />
      </motion.div>
    </div>
  );
}
