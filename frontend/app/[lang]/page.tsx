import { getDictionary, Locale } from '../../lib/i18n';
import EdumanLanding from './_components/EdumanLanding';

export default async function LandingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = (lang || 'az') as Locale;
  const dictionary = await getDictionary(locale);

  return <EdumanLanding lang={locale} dictionary={dictionary} />;
}
