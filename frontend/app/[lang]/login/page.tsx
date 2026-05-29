import React from 'react';
import { getDictionary, Locale } from '../../../lib/i18n';
import LoginClient from './LoginClient';

export default async function LoginPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang as Locale);
  
  return <LoginClient lang={lang} dictionary={dictionary} />;
}
