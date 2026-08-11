import { useCallback, useEffect, useId, useRef, type MouseEvent } from 'react';

export function LiquidWordmark({ text = 'OUTGOING' }: { text?: string }) {
  const filterId = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLParagraphElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const displaceRef = useRef<SVGFEDisplacementMapElement>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null);
  const rafRef = useRef(0);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const fitScaleRef = useRef(1);

  const fitWidth = useCallback(() => {
    const wrap = wrapRef.current;
    const measure = measureRef.current;
    const scaleEl = scaleRef.current;
    if (!wrap || !measure || !scaleEl) return;

    // Reset to measure natural glyph proportions
    scaleEl.style.transform = 'scale(1)';
    const naturalW = measure.getBoundingClientRect().width;
    const naturalH = measure.getBoundingClientRect().height;
    const available = wrap.getBoundingClientRect().width;
    if (naturalW <= 0 || available <= 0) return;

    const scale = available / naturalW;
    fitScaleRef.current = scale;
    scaleEl.style.transform = `scale(${scale})`;
    wrap.style.height = `${naturalH * scale}px`;
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    fitWidth();
    const ro = new ResizeObserver(() => fitWidth());
    ro.observe(wrap);
    // Fonts loading can change metrics
    document.fonts?.ready?.then(() => fitWidth()).catch(() => {});

    return () => {
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [fitWidth, text]);

  const tick = useCallback(() => {
    const current = currentRef.current;
    const target = targetRef.current;
    const next = current + (target - current) * 0.12;
    currentRef.current = next;

    if (displaceRef.current) {
      displaceRef.current.setAttribute('scale', String(next));
    }
    if (turbulenceRef.current) {
      const freq = 0.012 + next * 0.00035;
      turbulenceRef.current.setAttribute('baseFrequency', `${freq} ${freq * 0.7}`);
    }

    if (Math.abs(target - next) > 0.05) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      currentRef.current = target;
      if (displaceRef.current) {
        displaceRef.current.setAttribute('scale', String(target));
      }
      rafRef.current = 0;
    }
  }, []);

  const animateTo = useCallback(
    (value: number) => {
      targetRef.current = value;
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [tick]
  );

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const fromCenter = Math.hypot(x - 0.5, y - 0.5);
    const scale = 8 + (1 - Math.min(fromCenter * 1.6, 1)) * 10;
    animateTo(scale);
    el.style.setProperty('--lx', `${x * 100}%`);
    el.style.setProperty('--ly', `${y * 100}%`);
  };

  const onEnter = () => {
    wrapRef.current?.classList.add('is-hover');
    animateTo(12);
  };

  const onLeave = () => {
    wrapRef.current?.classList.remove('is-hover');
    animateTo(0);
  };

  return (
    <div
      ref={wrapRef}
      className="og-footer__wordmark-wrap"
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-label="Outgoing"
    >
      <svg className="og-footer__wordmark-defs" aria-hidden>
        <defs>
          <filter
            id={`liquid-${filterId}`}
            x="-8%"
            y="-40%"
            width="116%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.012 0.008"
              numOctaves="2"
              seed="3"
              result="noise"
            />
            <feDisplacementMap
              ref={displaceRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div ref={scaleRef} className="og-footer__wordmark-scale">
        <p
          ref={measureRef}
          className="og-footer__wordmark"
          style={{ filter: `url(#liquid-${filterId})` }}
        >
          {text}
        </p>
      </div>

      <div className="og-footer__wordmark-glass" aria-hidden />
    </div>
  );
}
