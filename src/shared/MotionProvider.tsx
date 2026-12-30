import React, { useEffect, useRef } from 'react';
import { ReactLenis, type LenisRef } from 'lenis/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAppStore } from './store';
import { STUDIO_THEMES } from './types';

gsap.registerPlugin(ScrollTrigger);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const activeStudio = useAppStore((s) => s.activeStudio);

  // Single-loop Lenis + GSAP ticker synchronization (autoRaf: false, lagSmoothing: 0)
  useEffect(() => {
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current?.lenis;
    if (!lenis) return;
    lenis.on('scroll', ScrollTrigger.update);
    return () => {
      lenis.off('scroll', ScrollTrigger.update);
    };
  }, []);

  // Morph global theme palette smoothly whenever the user switches studios (Sufra-inspired!)
  useEffect(() => {
    const theme = STUDIO_THEMES[activeStudio];
    gsap.to(document.documentElement, {
      '--surface-bg': theme.surfaceBg,
      '--surface-muted': theme.surfaceMuted,
      '--accent': theme.accent,
      '--accent-soft': theme.accentSoft,
      '--accent-2': theme.accent2,
      duration: 0.55,
      ease: 'power2.inOut',
    } as gsap.TweenVars);

    lenisRef.current?.lenis?.scrollTo(0, { immediate: false, duration: 0.65 });
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(t);
  }, [activeStudio]);

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        autoRaf: false,
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.8,
        respectReducedMotion: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
