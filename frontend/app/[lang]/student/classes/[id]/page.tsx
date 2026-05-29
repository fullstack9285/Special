import React from 'react';
import { getDictionary, Locale } from '../../../../../lib/i18n';
import StudentClassDetailClient from './StudentClassDetailClient';

export default async function StudentClassDetailPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  const dictionary = await getDictionary(lang as Locale);

  return <StudentClassDetailClient lang={lang} classId={id} dictionary={dictionary} />;
}
