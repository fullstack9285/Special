import { getDictionary, Locale } from '../../../lib/i18n';
import TutorListingClient from './_components/TutorListingClient';

export default async function TutorsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang as Locale);

  return <TutorListingClient lang={lang} dictionary={dictionary} />;
}
