"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  BookOpen, Star, ArrowRight, CheckCircle2, ChevronRight, PlayCircle,
  GraduationCap, Briefcase, Award, Shield, FileText, ChevronLeft, Clock
} from "lucide-react";
import { courses, categories } from "../../../data/courses";

interface EdumanLandingProps {
  lang: string;
  dictionary: any;
}

export default function EdumanLanding({ lang, dictionary }: EdumanLandingProps) {
  const [selectedCategory, setSelectedCategory] = useState("View All");
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);

  // Fallback translation handling
  const l = dictionary.landing || {
    hero: {
      journey: "Səyahətini kəşf et",
      title: "Dünyanın ən yaxşı müəllimlərindən 4500-dən çox kurs kəşf edin",
      desc: "Öyrənmə təşkilatınızı növbəti səviyyəyə qaldırın. Dünyadakı insanlarla biliklərini bölüşəcəklər.",
      cta: "Bütün kurslara bax",
      topRated: "Ən Yüksək",
      instructors: "Müəllimlər",
      studentsEnrolled: "21,100-dən çox şagird qeydiyyatdan keçib."
    },
    categories: {
      title: "Ən populyar kateqoriyaları kəşf edin",
      subtitle: "Kateqoriyalar"
    },
    courses: {
      title: "Dünyanın ən yaxşı kurslarını kəşf edin",
      subtitle: "Kurslar",
      viewAll: "Hamısına bax",
      lessons: "Dərs",
      viewDetails: "Detallara bax"
    },
    features: {
      skill: "2,420-dən çox kursla bacarıq qazanın",
      cert: "Sertifikat və dərəcələr əldə edin",
      anywhere: "İstənilən yerdə, istənilən vaxt öyrənin"
    },
    whyUs: {
      title: "Tələbələr bilik əldə etmək üçün niyə bizi seçirlər",
      desc: "İşçilərin bacarıq qazanmasına kömək etmək və karyera inkişafı təklif etmək biznes prioritetlərində ön sıralarda yer alır.",
      f1: "Fiziki məhdudiyyətli şəxslər üçün pulsuz",
      f2: "Kurslara asan qeydiyyat",
      f3: "Müvafiq kurs üçün sertifikat",
      moreBtn: "Bizim haqqımızda daha çox"
    },
    testimonials: {
      title: "Tələbələr Learnova haqqında nə düşünürlər"
    },
    banners: {
      tutorTitle: "Bu gündən başlayın",
      tutorDesc: "Müəllim olun və biliklərinizi paylaşın",
      tutorBtn: "Detallara bax",
      studentTitle: "Qazancınızı kəşf edin",
      studentDesc: "Bacarıqlı mükəmməllik mərkəzlərinizi rəqabətədavamlı saxlayın",
      studentBtn: "Kursları araşdır"
    },
    transform: {
      title: "Təhsil vasitəsilə həyatınızı dəyişdirin",
      desc: "İşçilərin bacarıq qazanmasına kömək etmək və karyera inkişafı təklif etmək biznes prioritetlərində ön sıralarda yer alır.",
      btn: "Necə başlamaq lazımdır?"
    }
  };

  const filteredCourses = selectedCategory === "View All"
    ? courses
    : courses.filter(c => c.category === selectedCategory);

  const testimonials = [
    {
      name: "Brandon Tylor",
      role: "Student",
      title: lang === "az" ? "Əla Təcrübə!" : "Best Experience!",
      text: lang === "az" 
        ? "Bütün təhsil xidmətləri arasında ödəniş, idarəetmə və dərslərin planlaşdırılması ən vacib amildir. Learnova ilə hər şey çox asandır!" 
        : "In every software as a service solution, user billing and payments are key aspects. Learnova solves this in a beautiful way.",
      rating: 5
    },
    {
      name: "Richard Joseph",
      role: "Student",
      title: lang === "az" ? "Faydalı Müəllimlər!" : "Helpful Instructors!",
      text: lang === "az"
        ? "Müəllimlərin dərsi izah etmə üslubu və AI imtahan testləri mövzuları tam başa düşməyə böyük kömək edir. Çox razı qaldım."
        : "The instructors' way of teaching and custom AI exams helped me fully grasp subjects easily. I highly recommend it.",
      rating: 5
    },
    {
      name: "Leyla Hasanova",
      role: "Student",
      title: lang === "az" ? "Yüksək Keyfiyyət!" : "Premium Quality!",
      text: lang === "az"
        ? "Təhsilimi təkmilləşdirmək üçün ən yaxşı platformadır. AI Ev Tapşırığı yoxlayıcısı sayəsində riyazi səhvlərimi dərhal düzəldə bilirəm."
        : "Best platform to level up my education. With the AI Homework assistant, I get instant corrections on my equations.",
      rating: 5
    }
  ];

  const handleNextTestimonial = () => {
    setActiveTestimonialIdx((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrevTestimonial = () => {
    setActiveTestimonialIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="bg-white min-h-screen text-gray-800 animate-fade-in font-sans pb-12">
      
      {/* 1. HERO SECTION */}
      <section className="relative bg-gray-50/50 py-16 md:py-28 overflow-hidden border-b border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Text */}
          <div className="space-y-6 max-w-xl text-left">
            <span className="text-xs font-bold text-blue-600 tracking-widest uppercase bg-blue-50/70 border border-blue-100 px-3.5 py-2 rounded-full inline-block animate-pulse">
              {l.hero.journey}
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
              {l.hero.title}
            </h1>
            <p className="text-sm md:text-base text-gray-500 leading-relaxed">
              {l.hero.desc}
            </p>
            <div className="pt-2">
              <Link
                href={`/${lang}/tutors`}
                className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-8 py-4 transition-all duration-300 transform hover:scale-102 hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer"
              >
                {l.hero.cta}
              </Link>
            </div>
          </div>

          {/* Right Mock Image Collage with outstanding hover states */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-80 h-80 md:w-100 md:h-100 rounded-full bg-blue-600/5 flex items-center justify-center border border-blue-50/50">
              
              {/* Central Premium Shield Circle */}
              <div className="w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-indigo-850 flex flex-col justify-center items-center text-white relative shadow-2xl p-6 text-center transform hover:rotate-2 transition-transform duration-500">
                <div className="absolute top-6 bg-white/10 backdrop-blur-md px-3.5 py-1 rounded-full text-4xs font-bold tracking-widest uppercase border border-white/20">
                  Online Learning
                </div>
                <GraduationCap className="w-14 h-14 md:w-16 md:h-16 mb-4 text-amber-300 drop-shadow-md animate-bounce" />
                <h3 className="font-bold text-lg md:text-xl tracking-wide">Learnova</h3>
                <p className="text-2xs text-blue-100 mt-2 max-w-xs leading-relaxed font-semibold">
                  {lang === "az" ? "İnteqrasiya olunmuş virtual siniflər və AI yoxlamaları." : "Integrated virtual classrooms and AI tools."}
                </p>
              </div>

              {/* Float Card 1: Top Rated Instructors */}
              <div className="absolute bottom-6 left-[-20px] bg-white border border-gray-100 rounded-2xl p-4 shadow-xl flex items-center gap-3 transform hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 animate-fade-in-up">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                </div>
                <div className="text-left">
                  <div className="font-extrabold text-xs text-gray-900">{l.hero.topRated}</div>
                  <div className="text-[10px] text-gray-400 font-bold mt-0.5">{l.hero.instructors}</div>
                </div>
              </div>

              {/* Float Card 2: Students Active */}
              <div className="absolute top-12 right-[-20px] bg-white border border-gray-100 rounded-2xl p-4 shadow-xl flex items-center gap-2.5 transform hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 animate-fade-in-up delay-200">
                <div className="flex -space-x-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-500 border-2 border-white text-white flex items-center justify-center text-4xs font-bold">A</div>
                  <div className="w-7 h-7 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center text-4xs font-bold">B</div>
                  <div className="w-7 h-7 rounded-full bg-purple-500 border-2 border-white text-white flex items-center justify-center text-4xs font-bold">C</div>
                </div>
                <div className="text-left text-[10px] font-bold text-gray-500">
                  {l.hero.studentsEnrolled}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPLORE CATEGORIES */}
      <section className="py-16 md:py-28 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-14">
        <div className="space-y-3">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 inline-block">{l.categories.subtitle}</span>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            {l.categories.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, idx) => (
            <div 
              key={idx} 
              className="p-6 bg-white border border-gray-100 rounded-2xl hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 flex items-center gap-5 text-left group hover:-translate-y-1.5 cursor-pointer shadow-xs"
            >
              <div className="w-14 h-14 rounded-2xl bg-gray-50 group-hover:bg-blue-600 group-hover:text-white text-blue-600 flex items-center justify-center text-2xl shrink-0 transition-all duration-300 transform group-hover:scale-105 shadow-2xs">
                {cat.icon}
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900 group-hover:text-blue-600 transition-colors">{cat.name}</h3>
                <p className="text-xs text-gray-450 mt-1 font-semibold leading-relaxed">{cat.count}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. DISCOVER COURSES */}
      <section className="py-16 md:py-28 bg-gray-50/50 border-t border-b border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Header & Tabs */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-6 border-b border-gray-150/60">
            <div className="space-y-2 text-left">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-lg inline-block">{l.courses.subtitle}</span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                {l.courses.title}
              </h2>
            </div>
            
            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 bg-white border border-gray-200 p-1.5 rounded-2xl text-xs font-bold shadow-2xs shrink-0">
              {["View All", "Data Science", "Development", "Business", "Life Style"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedCategory(tab)}
                  className={`px-4.5 py-2.5 rounded-xl transition-all cursor-pointer ${
                    selectedCategory === tab
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  {tab === "View All" ? l.courses.viewAll : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Courses grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((c) => (
              <div 
                key={c.id} 
                className="bg-white border border-gray-150 rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300 flex flex-col group hover:-translate-y-1.5"
              >
                {/* Course Banner */}
                <div className={`h-48 ${c.image} flex items-center justify-center p-4 relative text-white shrink-0 transition-transform duration-300 overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/10 transition-opacity group-hover:opacity-20" />
                  <span className="absolute top-4 left-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-4xs font-black tracking-widest uppercase border border-white/10">
                    Best Seller
                  </span>
                  <BookOpen className="w-14 h-14 text-white/60 transform group-hover:scale-110 transition-transform duration-500" />
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-3xs font-bold text-gray-400">
                      <span className="text-blue-600 uppercase tracking-widest">{c.category}</span>
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-gray-700">{c.rating} ({c.reviewsCount})</span>
                      </div>
                    </div>
                    <h3 className="font-bold text-base text-gray-900 leading-snug group-hover:text-blue-600 transition-colors">
                      {c.title}
                    </h3>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                    <span className="text-sm font-bold text-gray-900">
                      {typeof c.price === "number" ? `$${c.price.toFixed(2)}` : c.price}
                    </span>
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 px-3 py-1 rounded-xl">
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-4xs font-bold shadow-xs">
                        {c.instructorAvatar}
                      </div>
                      <span className="text-3xs font-bold text-gray-650">{c.instructorName}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 text-3xs font-semibold text-gray-400">
                    <span>{c.lessonsCount} {l.courses.lessons}</span>
                    <Link href={`/${lang}/tutors`} className="text-blue-600 flex items-center gap-0.5 hover:underline font-bold">
                      {l.courses.viewDetails} <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. BLUE BANNER RIBBON */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-12 shadow-inner">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white shadow-xs shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm">{l.features.skill}</h3>
              <p className="text-xs text-blue-100/90 mt-0.5">Learn professional courses</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-4 border-t border-white/10 pt-6 md:border-t-0 md:pt-0">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white shadow-xs shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm">{l.features.cert}</h3>
              <p className="text-xs text-blue-100/90 mt-0.5">From certified educators</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-4 border-t border-white/10 pt-6 md:border-t-0 md:pt-0">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white shadow-xs shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm">{l.features.anywhere}</h3>
              <p className="text-xs text-blue-100/90 mt-0.5">Flexible schedules online</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY STUDENTS CHOOSE US */}
      <section className="py-16 md:py-28 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center text-left">
        
        {/* Collage Represented Mock Graphics */}
        <div className="flex justify-center relative">
          <div className="relative w-80 h-80 rounded-3xl bg-gray-50 flex items-center justify-center border border-gray-100 overflow-hidden shadow-xl transform hover:scale-102 transition-transform duration-300">
            <div className="absolute top-4 left-4 w-12 h-12 bg-amber-400 rounded-2xl animate-pulse" />
            <div className="absolute bottom-4 right-4 w-16 h-16 bg-blue-600 rounded-2xl" />
            <div className="p-8 text-center space-y-4 z-10">
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
              <h3 className="font-bold text-gray-900 text-base">{lang === "az" ? "Virtual Sinif Otağı" : "Virtual Classroom System"}</h3>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">Collaborative modules, interactive mock chats, and real-time AI tests.</p>
            </div>
          </div>
        </div>

        {/* Content list */}
        <div className="space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
            {l.whyUs.title}
          </h2>
          <p className="text-xs md:text-sm text-gray-500 leading-relaxed font-semibold">
            {l.whyUs.desc}
          </p>

          <div className="space-y-3.5 pt-2">
            {[
              l.whyUs.f1,
              l.whyUs.f2,
              l.whyUs.f3
            ].map((feature, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs md:text-sm font-bold text-gray-800">
                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <Link 
              href={`/${lang}/register`} 
              className="inline-flex items-center justify-center h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/10 cursor-pointer transition-all duration-300 transform hover:scale-102"
            >
              {l.whyUs.moreBtn}
            </Link>
          </div>
        </div>
      </section>

      {/* 6. SWIPER TESTIMONIALS CAROUSEL SLIDER */}
      <section className="py-16 md:py-28 bg-gray-50/50 border-t border-b border-gray-100 text-center">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="space-y-2">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-lg inline-block">Testimonials</span>
            <h2 className="text-2xl font-bold text-gray-900">
              {l.testimonials.title}
            </h2>
          </div>

          {/* Dynamic Testimonial Carousel Slide */}
          <div className="relative max-w-2xl mx-auto">
            {/* Slide */}
            <div className="bg-white border border-gray-150 p-8 rounded-3xl text-left space-y-5 shadow-lg relative min-h-[220px] flex flex-col justify-between animate-fade-in">
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs font-semibold text-gray-900 border-b border-gray-50 pb-3">
                  <span className="text-blue-600 text-sm tracking-wide">{testimonials[activeTestimonialIdx].title}</span>
                  <div className="flex text-amber-400">
                    {Array.from({ length: testimonials[activeTestimonialIdx].rating }).map((_, i) => (
                      <Star key={i} className="w-4.5 h-4.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed font-semibold">
                  &ldquo;{testimonials[activeTestimonialIdx].text}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-3.5 pt-3 border-t border-gray-50 shrink-0">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {testimonials[activeTestimonialIdx].name[0]}
                </div>
                <div>
                  <div className="font-semibold text-xs text-gray-900">{testimonials[activeTestimonialIdx].name}</div>
                  <div className="text-[10px] text-gray-400 font-medium">{testimonials[activeTestimonialIdx].role}</div>
                </div>
              </div>
            </div>

            {/* Slider Navigation Buttons */}
            <div className="flex justify-center gap-3 mt-6">
              <button 
                onClick={handlePrevTestimonial}
                className="w-10 h-10 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-xs"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={handleNextTestimonial}
                className="w-10 h-10 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-xs"
                aria-label="Next slide"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Dots */}
            <div className="flex justify-center gap-1.5 mt-3">
              {testimonials.map((_, idx) => (
                <span 
                  key={idx} 
                  className={`h-2 rounded-full transition-all duration-300 ${activeTestimonialIdx === idx ? "w-5 bg-blue-600" : "w-2 bg-gray-200"}`} 
                />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 7. DOUBLE BANNER CARDS */}
      <section className="py-16 md:py-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Banner Left */}
        <div className="p-8 bg-blue-50/50 border border-blue-100 rounded-3xl flex flex-col justify-between space-y-6 text-left transform hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
          <div className="space-y-2">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">{l.banners.tutorTitle}</span>
            <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">{l.banners.tutorDesc}</h3>
          </div>
          <div>
            <Link 
              href={`/${lang}/register`}
              className="inline-flex items-center justify-center h-10.5 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 cursor-pointer"
            >
              {l.banners.tutorBtn}
            </Link>
          </div>
        </div>

        {/* Banner Right */}
        <div className="p-8 bg-amber-50/50 border border-amber-100 rounded-3xl flex flex-col justify-between space-y-6 text-left transform hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
          <div className="space-y-2">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">{l.banners.studentTitle}</span>
            <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">{l.banners.studentDesc}</h3>
          </div>
          <div>
            <Link 
              href={`/${lang}/tutors`}
              className="inline-flex items-center justify-center h-10.5 px-6 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-amber-500/10 cursor-pointer"
            >
              {l.banners.studentBtn}
            </Link>
          </div>
        </div>

      </section>

      {/* 8. TRANSFORM LIFE SECTION */}
      <section className="py-16 md:py-28 bg-gray-50/50 border-t border-b border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center text-left">
          <div className="flex justify-center">
            <div className="w-56 h-56 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-700 flex items-center justify-center text-white text-5xl relative shadow-2xl">
              💡
              <div className="absolute bottom-2 left-2 w-10 h-10 rounded-full bg-amber-400 animate-bounce" />
            </div>
          </div>
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">
              {l.transform.title}
            </h2>
            <p className="text-xs md:text-sm text-gray-500 leading-relaxed font-semibold">
              {l.transform.desc}
            </p>
            <div className="pt-2">
              <a 
                href="#"
                onClick={(e) => { e.preventDefault(); alert("Intro video simulation!"); }}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-lg"
              >
                <PlayCircle className="w-4.5 h-4.5 text-amber-400" />
                {l.transform.btn}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PARTNER LOGOS */}
      <section className="py-14 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-20 opacity-40 grayscale hover:grayscale-0 transition-all duration-300">
          {["UNIVERSITY", "BOOK STAR", "HIGH HILL", "BOOK STAR", "ACADEMY"].map((logo, i) => (
            <span key={i} className="font-bold text-sm md:text-base tracking-widest text-gray-400 hover:text-blue-600 transition-colors">
              {logo}
            </span>
          ))}
        </div>
      </section>

    </div>
  );
}
