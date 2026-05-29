import React from 'react';
import { getDictionary, Locale } from '../../../../../lib/i18n';
import TeacherClassDetailClient from './TeacherClassDetailClient';

export default async function TeacherClassDetailPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  const dictionary = await getDictionary(lang as Locale);

  return <TeacherClassDetailClient lang={lang} classId={id} dictionary={dictionary} />;
}
