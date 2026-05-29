"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";

interface LanguageSwitcherProps {
  currentLang: string;
  currentPath: string;
}

const languages = [
  { code: "az", label: "Azərbaycan" },
  { code: "en", label: "English" },
  { code: "ru", label: "Русский" },
] as const;

export function LanguageSwitcher({ currentLang, currentPath }: LanguageSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function handleLanguageSelect(langCode: string) {
    if (langCode === currentLang) {
      setIsOpen(false);
      return;
    }

    // Replace the locale segment in the current path
    // currentPath is like /az/tutors/123 → /en/tutors/123
    const segments = currentPath.split("/");
    // segments[0] is "", segments[1] is the locale
    if (segments.length >= 2) {
      segments[1] = langCode;
    }
    const newPath = segments.join("/") || `/${langCode}`;

    setIsOpen(false);
    router.push(newPath);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Switch language"
        className="flex items-center justify-center w-11 h-11 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <Globe className="w-5 h-5" />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-50"
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              role="menuitem"
              type="button"
              onClick={() => handleLanguageSelect(lang.code)}
              className={`w-full text-left px-4 py-2.5 min-h-[44px] text-sm transition-colors cursor-pointer ${
                lang.code === currentLang
                  ? "text-blue-600 font-semibold bg-blue-50"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
