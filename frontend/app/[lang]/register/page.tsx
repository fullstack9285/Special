import React from 'react';
import { getDictionary, Locale } from '../../../lib/i18n';
import RegisterClient from './RegisterClient';

export default async function RegisterPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang as Locale);
  
  return <RegisterClient lang={lang} dictionary={dictionary} />;
}
