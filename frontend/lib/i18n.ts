export type Locale = 'az' | 'en' | 'ru';

const dictionaries = {
  az: () => import('./dictionaries/az.json').then((module) => module.default),
  en: () => import('./dictionaries/en.json').then((module) => module.default),
  ru: () => import('./dictionaries/ru.json').then((module) => module.default),
};

export const getDictionary = async (locale: Locale) => {
  if (!dictionaries[locale]) {
    return dictionaries['az'](); // Default fallback
  }
  return dictionaries[locale]();
};
