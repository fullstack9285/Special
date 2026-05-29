import React from 'react';
import { getDictionary, Locale } from '../../../lib/i18n';
import TeacherDashboardClient from './TeacherDashboardClient';

export default async function TeacherPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang as Locale);
  
  return <TeacherDashboardClient lang={lang} dictionary={dictionary} />;
}
