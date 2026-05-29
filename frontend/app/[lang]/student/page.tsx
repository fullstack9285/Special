import React from 'react';
import { getDictionary, Locale } from '../../../lib/i18n';
import StudentDashboardClient from './StudentDashboardClient';

export default async function StudentPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang as Locale);
  
  return <StudentDashboardClient lang={lang} dictionary={dictionary} />;
}
