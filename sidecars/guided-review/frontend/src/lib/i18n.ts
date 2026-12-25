export type Locale = 'en' | 'ru';

export function locale(): Locale {
  if (typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('ru')) return 'ru';
  if (typeof navigator !== 'undefined' && /^ru\b/i.test(navigator.language || '')) return 'ru';
  return 'en';
}

export function ru(value: string, russian: string): string {
  return locale() === 'ru' ? russian : value;
}
