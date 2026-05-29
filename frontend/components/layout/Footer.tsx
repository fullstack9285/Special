import Link from "next/link";

interface FooterProps {
  lang: string;
  dictionary: any;
}

export function Footer({ lang, dictionary }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const copyright = dictionary.footer.copyright.replace("{year}", String(currentYear));

  const linkGroups = [
    {
      heading: dictionary.footer.product,
      links: [
        { label: dictionary.nav.tutors, href: `/${lang}/tutors` },
        { label: "Search", href: `/${lang}/tutors` },
      ],
    },
    {
      heading: dictionary.footer.company,
      links: [
        { label: "About", href: "#" },
        { label: "Contact", href: "#" },
      ],
    },
    {
      heading: dictionary.footer.legal,
      links: [
        { label: "Privacy", href: "#" },
        { label: "Terms", href: "#" },
      ],
    },
  ];

  return (
    <footer className="bg-gray-50 border-t border-gray-100">
      <div className="max-w-[1280px] mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand column */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-gray-900">Learnova</h2>
            <p className="text-base md:text-sm text-gray-600 leading-relaxed">
              {dictionary.footer.description}
            </p>
          </div>

          {/* Link groups */}
          {linkGroups.map((group) => (
            <div key={group.heading} className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">
                {group.heading}
              </h3>
              <ul className="space-y-1">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center text-base md:text-sm text-gray-600 hover:text-gray-900 transition-colors min-h-[44px] md:min-h-0"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Copyright */}
        <div className="mt-10 pt-6 border-t border-gray-200">
          <p className="text-base md:text-sm text-gray-500">{copyright}</p>
        </div>
      </div>
    </footer>
  );
}
