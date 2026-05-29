import Link from "next/link";

interface HeroSectionProps {
  lang: string;
  dictionary: any;
}

export function HeroSection({ lang, dictionary }: HeroSectionProps) {
  return (
    <section className="relative py-16 md:py-24 overflow-hidden">
      {/* Subtle decorative accent — small dot pattern */}
      <div
        className="absolute top-8 right-8 w-24 h-24 opacity-[0.04] pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(circle, #3B82F6 1.5px, transparent 1.5px)",
          backgroundSize: "12px 12px",
        }}
      />

      <div className="max-w-[1280px] mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight max-w-3xl mx-auto">
          {dictionary.hero.headline}
        </h1>

        <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
          {dictionary.hero.subheadline}
        </p>

        <div className="mt-8">
          <Link
            href={`/${lang}/tutors`}
            className="inline-flex items-center justify-center min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-3 transition-colors"
          >
            {dictionary.hero.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
