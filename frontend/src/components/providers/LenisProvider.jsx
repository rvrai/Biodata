import { useEffect, useRef } from 'react';

const LenisProvider = ({ children }) => {
  const lenisRef = useRef(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, startTimer=0, generation=0;
    const finePointer=window.matchMedia('(pointer: fine)');

    const stop = () => {
      generation++;if(startTimer)clearTimeout(startTimer);startTimer=0;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    const configure = () => {
      stop();
      if (preference.matches || !finePointer.matches || document.hidden) return;
      const ticket=generation;
      startTimer=window.setTimeout(async()=>{ startTimer=0;
      const {default:Lenis}=await import('lenis');
      if(ticket!==generation)return;
      lenisRef.current = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
      });

      const raf = (time) => {
        lenisRef.current?.raf(time);
        frame = requestAnimationFrame(raf);
      };
      frame = requestAnimationFrame(raf);
      },2200);
    };

    configure();
    preference.addEventListener('change', configure);
    finePointer.addEventListener('change',configure);
    document.addEventListener('visibilitychange',configure);
    return () => {
      preference.removeEventListener('change', configure);
      finePointer.removeEventListener('change',configure);
      document.removeEventListener('visibilitychange',configure);
      stop();
    };
  }, []);

  return <>{children}</>;
};

export default LenisProvider;
