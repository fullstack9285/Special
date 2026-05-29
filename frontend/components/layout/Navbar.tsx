"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Menu, X, ChevronDown, User, ShieldCheck, GraduationCap, Laptop, 
  Search, ShoppingCart, BookOpen, Globe
} from "lucide-react";
import { LanguageSwitcher } from "../features/LanguageSwitcher";
import { NotificationBell } from "../features/NotificationBell";

interface NavbarProps {
  lang: string;
  dictionary: any;
}

export function Navbar({ lang, dictionary }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [dashboardMenuOpen, setDashboardMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const categoryRef = useRef<HTMLDivElement>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const nav = dictionary.nav;

  // Navigation Links
  const navLinks = [
    { href: `/${lang}`, label: nav.home },
    { href: `/${lang}/tutors`, label: nav.tutors },
  ];

  // Categories list matching Eduman screenshot
  const categories = [
    "Development",
    "Business",
    "Data Science",
    "Marketing",
    "Life Styles",
    "Photography",
    "Art and Design",
    "Health and Fitness",
    "Music"
  ];

  const dashboardItems = [
    { href: `/${lang}/student`, label: lang === "az" ? "Şagird Kabineti" : lang === "ru" ? "Личный кабинет ученика" : "Student Dashboard", icon: Laptop },
    { href: `/${lang}/teacher`, label: lang === "az" ? "Müəllim Kabineti" : lang === "ru" ? "Личный кабинет учителя" : "Teacher Dashboard", icon: GraduationCap },
    { href: `/${lang}/admin`, label: lang === "az" ? "Admin Paneli" : lang === "ru" ? "Панель администратора" : "Admin Panel", icon: ShieldCheck },
  ];

  // Click outside to close dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setCategoryMenuOpen(false);
      }
      if (dashboardRef.current && !dashboardRef.current.contains(event.target as Node)) {
        setDashboardMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCategoryMenuOpen(false);
    setDashboardMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  function isActive(href: string): boolean {
    if (href === `/${lang}`) {
      return pathname === `/${lang}` || pathname === `/${lang}/`;
    }
    return pathname.startsWith(href);
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 shadow-xs">
      <nav
        className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 md:h-20 gap-4"
        aria-label="Main navigation"
      >
        
        {/* LEFT SECTION: Logo and Categories Dropdown */}
        <div className="flex items-center gap-6 shrink-0">
          {/* PREMIUM GRADIENT LOGO FOR LEARNOVA */}
          <Link href={`/${lang}`} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-md shadow-blue-500/20 flex items-center justify-center text-white transform group-hover:scale-105 transition-all duration-300">
              <svg className="w-5.5 h-5.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
              </svg>
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent group-hover:opacity-95 transition-opacity">
              Learnova
            </span>
          </Link>

          {/* Categories button (matches Eduman layout) */}
          <div className="hidden lg:block relative" ref={categoryRef}>
            <button
              onClick={() => setCategoryMenuOpen(!categoryMenuOpen)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-gray-50/50 hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer"
            >
              <div className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-3xs"></span>
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-3xs"></span>
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-3xs"></span>
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-3xs"></span>
              </div>
              <span>{lang === "az" ? "Kateqoriya" : lang === "ru" ? "Категория" : "Category"}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${categoryMenuOpen ? "rotate-180" : ""}`} />
            </button>

            {categoryMenuOpen && (
              <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white border border-gray-100 shadow-xl py-2.5 z-50 animate-fade-in">
                {categories.map((cat, idx) => (
                  <Link
                    key={idx}
                    href={`/${lang}/tutors`}
                    className="flex items-center justify-between px-4 py-2 text-xs font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                  >
                    <span>{cat}</span>
                    <span className="text-3xs text-gray-400 font-normal">Course</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* MIDDLE SECTION: Search courses Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-sm relative">
          <input
            type="text"
            placeholder={lang === "az" ? "Kursları axtar..." : lang === "ru" ? "Поиск курсов..." : "Search courses..."}
            className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium placeholder-gray-400 outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
          />
          <Search className="w-4 h-4 text-gray-400 absolute right-3.5 pointer-events-none" />
        </div>

        {/* RIGHT NAVIGATION & MENUS */}
        <div className="hidden lg:flex items-center gap-6 shrink-0">
          
          {/* Main navigation links */}
          <div className="flex items-center gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-colors ${
                  isActive(link.href)
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50/80"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Quick Cabinets / Dashboards Dropdown */}
            <div className="relative" ref={dashboardRef}>
              <button
                onClick={() => setDashboardMenuOpen(!dashboardMenuOpen)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold tracking-wide uppercase text-gray-600 hover:text-gray-900 hover:bg-gray-50/80 transition-colors cursor-pointer"
              >
                <span>{lang === "az" ? "Kabinetlər" : lang === "ru" ? "Панели" : "Dashboards"}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${dashboardMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {dashboardMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-gray-100 shadow-xl py-2.5 z-50 animate-fade-in">
                  <div className="px-4 py-1.5 text-3xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 mb-1 pb-2">
                    {lang === "az" ? "Rol Seçimi" : "Role View"}
                  </div>
                  {dashboardItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <item.icon className="w-4 h-4 text-gray-400 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Cart Icon with badge (Eduman style) */}
          <Link href={`/${lang}/tutors`} className="relative text-gray-600 hover:text-gray-900 transition-colors">
            <ShoppingCart className="w-5.5 h-5.5" />
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-4xs font-bold">
              1
            </span>
          </Link>

          {/* Notification Bell (authenticated only) */}
          {isAuthenticated && <NotificationBell lang={lang} />}

          {/* Multilingual Switcher */}
          <LanguageSwitcher currentLang={lang} currentPath={pathname} />

          {/* Auth buttons */}
          <div className="flex items-center gap-3 border-l border-gray-150 pl-5">
            <Link
              href={`/${lang}/login`}
              className="text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors"
            >
              {lang === "az" ? "Giriş" : lang === "ru" ? "Войти" : "Sign In"}
            </Link>
            <Link
              href={`/${lang}/register`}
              className="inline-flex items-center justify-center h-10 px-5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/10"
            >
              {lang === "az" ? "Qeydiyyat" : lang === "ru" ? "Регистрация" : "Sign Up"}
            </Link>
          </div>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden flex items-center justify-center w-11 h-11 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-6 h-6" />
        </button>
      </nav>

      {/* MOBILE OVERLAY DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-white lg:hidden overflow-y-auto">
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-100 shadow-2xs">
            <Link href={`/${lang}`} className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">L</div>
              <span className="text-lg font-bold tracking-tight text-gray-900">Learnova</span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-11 h-11 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-5.5 h-5.5" />
            </button>
          </div>

          <div className="flex flex-col px-4 py-6 gap-3">
            {/* Search Input for Mobile */}
            <div className="relative mb-2">
              <input
                type="text"
                placeholder={lang === "az" ? "Kursları axtar..." : "Search courses..."}
                className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none"
              />
              <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-3" />
            </div>

            <div className="text-3xs font-bold text-gray-400 uppercase tracking-widest px-4 mt-2">
              {lang === "az" ? "Əsas Keçidlər" : "Navigation"}
            </div>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                  isActive(link.href)
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="my-1 border-t border-gray-100" />
            
            <div className="text-3xs font-bold text-gray-400 uppercase tracking-widest px-4">
              {lang === "az" ? "Kabinetlər" : "Dashboards"}
            </div>
            {dashboardItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                <item.icon className="w-4 h-4 text-gray-400" />
                <span>{item.label}</span>
              </Link>
            ))}

            <div className="my-1 border-t border-gray-100" />

            <div className="flex items-center px-4 py-2 justify-between">
              <span className="text-xs font-bold text-gray-500">{lang === "az" ? "Dil seçimi:" : "Language:"}</span>
              <LanguageSwitcher currentLang={lang} currentPath={pathname} />
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href={`/${lang}/login`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center w-full h-11 px-4 text-xs font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-250 transition-colors"
              >
                {lang === "az" ? "Giriş" : "Sign In"}
              </Link>
              <Link
                href={`/${lang}/register`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center w-full h-11 px-4 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-500/10"
              >
                {lang === "az" ? "Qeydiyyat" : "Sign Up"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
