/**
 * Animate Digits / Count ticker in vanilla TypeScript.
 * Inspired by unlumen UI animate-digits & animate-count components.
 */
export interface AnimateCountOptions {
  duration?: number; // ms, default 400
  decimals?: number; // default 1
  suffix?: string;   // e.g. '%'
  onUpdate?: (formatted: string) => void;
}

export function animateCount(
  element: HTMLElement,
  fromVal: number,
  toVal: number,
  options: AnimateCountOptions = {},
) {
  const duration = options.duration ?? 450;
  const decimals = options.decimals ?? 1;
  const suffix = options.suffix ?? '';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || duration <= 0) {
    element.textContent = `${toVal.toFixed(decimals)}${suffix}`;
    return;
  }

  const startTime = performance.now();

  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    // Smooth ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = fromVal + (toVal - fromVal) * ease;

    element.textContent = `${current.toFixed(decimals)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      element.textContent = `${toVal.toFixed(decimals)}${suffix}`;
    }
  }

  requestAnimationFrame(step);
}
