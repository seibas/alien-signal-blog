'use client';

import { useEffect, useRef, useState } from 'react';
import { ScaleSign, PAD } from '@/lib/scaleSign';
import AlienWordmark from './AlienWordmark';

/**
 * The big Alien Signal lettering, covered in scales that turn in a wave.
 * - One line on wide screens, two lines with fewer and bigger scales on phones.
 * - The wave plays by itself once, the first time the lettering is on screen.
 * - The mouse, or a finger dragged sideways, turns the scales it passes over.
 * - Tap or click a letter to start the wave from there.
 * - Stops when it is off screen, and stays still with "reduce motion" on.
 * The flat letters below the canvas are the first paint, so nothing jumps.
 */
export default function AlienSign() {
  const canvasRef = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas?.getContext?.('2d') || typeof ResizeObserver === 'undefined') return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sign = new ScaleSign(canvas, { still: calm.matches });
    const onCalm = (e) => sign.setStill(e.matches);
    calm.addEventListener?.('change', onCalm);
    setLive(true);

    return () => {
      calm.removeEventListener?.('change', onCalm);
      sign.destroy();
    };
  }, []);

  return (
    <div className="sg-sign">
      <div className={`sg-sign-box ${live ? 'is-live' : ''}`}>
        <AlienWordmark className="sg-sign-wide" lines={['ALIEN SIGNAL']} pad={PAD} />
        <AlienWordmark className="sg-sign-tall" lines={['ALIEN', 'SIGNAL']} pad={PAD} />
        <canvas ref={canvasRef} role="img" aria-label="Alien Signal" />
      </div>
    </div>
  );
}
