import React from 'react';
import { getDictionary, Locale } from '../../../lib/i18n';
import AdminDashboardClient from './AdminDashboardClient';

export default async function AdminPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang as Locale);
  
  return <AdminDashboardClient lang={lang} dictionary={dictionary} />;
}
