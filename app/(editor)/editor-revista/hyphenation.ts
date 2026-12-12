import { hyphenateSync } from 'hyphen/ca';

export type HyphenationMode = 'integrated' | 'browser';

export function resolveHyphenation(mode: HyphenationMode | undefined, nativeAvailable: boolean | null): HyphenationMode {
  return mode === 'browser' && nativeAvailable ? 'browser' : 'integrated';
}

export function hyphenateCatalan(text: string): string {
  // A soft hyphen cannot replace the middle dot when a geminated l is split.
  return hyphenateSync(text, { html: false })
    .replace(/(l)\u00ad(?=·l)|(l·)\u00ad(?=l)/giu, '$1$2');
}

export function browserHyphenatesCatalan(): boolean {
  if (!CSS.supports('hyphens', 'auto') && !CSS.supports('-webkit-hyphens', 'auto')) return false;

  const sample = document.createElement('div');
  sample.lang = 'ca';
  sample.setAttribute('aria-hidden', 'true');
  sample.style.cssText = [
    'all: initial', 'display: block', 'position: fixed', 'top: 0', 'left: 0', 'visibility: hidden',
    'font: 16px/20px monospace', 'width: 8ch', 'white-space: normal', 'word-break: normal', 'overflow-wrap: normal',
  ].join(';');

  document.body.append(sample);
  try {
    return ['extraordinàriament', 'inconstitucionalitat', 'responsabilitat'].some((word) => {
      sample.textContent = word;
      sample.style.setProperty('-webkit-hyphens', 'none');
      sample.style.hyphens = 'none';
      const unbrokenHeight = sample.offsetHeight;
      sample.style.setProperty('-webkit-hyphens', 'auto');
      sample.style.hyphens = 'auto';
      return sample.offsetHeight > unbrokenHeight;
    });
  } finally {
    sample.remove();
  }
}
