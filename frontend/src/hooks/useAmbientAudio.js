import { useRef, useState, useCallback, useEffect } from 'react';

// Original synthesized ambient harmonic pad using Web Audio API.
// Zero third-party copyrighted audio assets; gently fades in/out on user toggle.
export function useAmbientAudio() {
  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const oscsRef = useRef([]);
  const [enabled, setEnabled] = useState(false);

  const stopAudio = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.6);
      setTimeout(() => {
        oscsRef.current.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
        oscsRef.current = [];
        if (ctxRef.current) {
          ctxRef.current.close().catch(() => {});
          ctxRef.current = null;
        }
      }, 700);
    }
    setEnabled(false);
  }, []);

  const startAudio = useCallback(async () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (ctxRef.current) {
      stopAudio();
      return;
    }

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, ctx.currentTime);
    filter.Q.setValueAtTime(1.2, ctx.currentTime);

    filter.connect(master);
    master.connect(ctx.destination);

    // Warm dreamy Dmaj9/F# minor ambient chord
    const freqs = [110, 164.81, 220, 277.18, 329.63];
    const oscs = [];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 2) * 4, ctx.currentTime);

      // Slow subtle breathing LFO per voice
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.08 + idx * 0.03, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.04, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();

      gain.gain.setValueAtTime(idx < 2 ? 0.25 : 0.1, ctx.currentTime);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();

      oscs.push(osc, lfo);
    });

    ctxRef.current = ctx;
    masterRef.current = master;
    oscsRef.current = oscs;
    setEnabled(true);
  }, [stopAudio]);

  const toggle = useCallback(() => {
    if (enabled) {
      stopAudio();
    } else {
      startAudio();
    }
  }, [enabled, startAudio, stopAudio]);

  useEffect(() => {
    return () => {
      oscsRef.current.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { enabled, toggle, stopAudio };
}
