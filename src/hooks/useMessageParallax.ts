import { useEffect, useRef } from 'react';

function getScrollParent(node: HTMLElement | null): HTMLElement | Window {
  let el = node?.parentElement ?? null;
  while (el) {
    const style = getComputedStyle(el);
    const oy = style.overflowY;
    if (
      (oy === 'auto' || oy === 'scroll' || oy === 'overlay') &&
      el.scrollHeight > el.clientHeight + 1
    ) {
      return el;
    }
    el = el.parentElement;
  }
  return window;
}

/** Layered scroll parallax for the #how message section. */
export function useMessageParallax() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const copy = copyRef.current;
    const title = titleRef.current;
    if (!section || !copy || !title) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) {
      section.classList.remove('is-parallax');
      return;
    }

    section.classList.add('is-parallax');
    const scroller = getScrollParent(section);
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight || 1;

      // How far the section midpoint is from the viewport midpoint (−1 … 1)
      const mid = rect.top + rect.height / 2;
      const viewMid = viewH / 2;
      const raw = (viewMid - mid) / (viewH * 0.65);
      const t = Math.max(-1, Math.min(1, raw));

      // Opposite directions — clearly visible travel
      const copyY = t * 90;
      const titleY = t * -140;
      const bgY = t * 40;

      copy.style.transform = `translate3d(0, ${copyY.toFixed(1)}px, 0)`;
      title.style.transform = `translate3d(0, ${titleY.toFixed(1)}px, 0)`;
      section.style.setProperty('--parallax-bg', `${bgY.toFixed(1)}px`);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    // Capture any nested scrollers (e.g. Cursor preview panes)
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
      section.classList.remove('is-parallax');
    };
  }, []);

  return { sectionRef, copyRef, titleRef };
}
