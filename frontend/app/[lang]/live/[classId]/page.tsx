import { getDictionary, Locale } from "@/lib/i18n";
import LiveClassroomClient from "./LiveClassroomClient";

interface PageProps {
  params: Promise<{ lang: Locale; classId: string }>;
}

export default async function LiveClassroomPage({ params }: PageProps) {
  const { lang, classId } = await params;
  const dictionary = await getDictionary(lang);

  return (
    <LiveClassroomClient lang={lang} classId={classId} dictionary={dictionary} />
  );
}
