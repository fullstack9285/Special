// TypeScript interfaces for the Learnova tutor marketplace

export interface TimeSlot {
  id: string;
  startTime: string; // "HH:mm" format
  endTime: string; // "HH:mm" format
  available: boolean;
}

export interface DaySlots {
  date: string; // ISO date string "YYYY-MM-DD"
  slots: TimeSlot[];
}

export interface Tutor {
  id: string;
  name: string;
  avatar: string; // Placeholder URL or initials
  bio: string;
  subjects: string[];
  hourlyRate: number;
  currency: string; // "AZN"
  rating: number; // 0.0 – 5.0
  reviewCount: number;
  experience: number; // Years
  languages: string[]; // e.g. ["az", "en", "ru"]
  availability: DaySlots[];
}

export interface FilterState {
  subjects: string[];
  priceRange: [number, number];
  minRating: number;
}

export interface BookingConfirmation {
  tutorId: string;
  tutorName: string;
  date: string;
  startTime: string;
  endTime: string;
  confirmedAt: string; // ISO timestamp
}

// Helper: generate ISO date string for N days from today
function getDateFromToday(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split("T")[0];
}

// Helper: generate time slots for a given day offset
function generateDaySlots(dayOffset: number, slotPattern: number[][]): DaySlots {
  return {
    date: getDateFromToday(dayOffset),
    slots: slotPattern.map(([startHour, endHour], index) => ({
      id: `slot-${dayOffset}-${index}`,
      startTime: `${String(startHour).padStart(2, "0")}:00`,
      endTime: `${String(endHour).padStart(2, "0")}:00`,
      available: true,
    })),
  };
}

// Generate 7 days of availability with varied slot patterns
function generateAvailability(patterns: number[][][]): DaySlots[] {
  return patterns.map((pattern, index) => generateDaySlots(index + 1, pattern));
}

export const tutors: Tutor[] = [
  {
    id: "tutor-1",
    name: "Aysel Mammadova",
    avatar: "AM",
    bio: "Experienced mathematics teacher with a passion for making complex concepts accessible. Specializes in algebra, calculus, and exam preparation for university entrance tests. Has helped over 200 students achieve their academic goals.",
    subjects: ["Mathematics"],
    hourlyRate: 35,
    currency: "AZN",
    rating: 4.8,
    reviewCount: 124,
    experience: 8,
    languages: ["az", "en", "ru"],
    availability: generateAvailability([
      [[9, 10], [10, 11], [14, 15], [15, 16]],
      [[10, 11], [11, 12], [16, 17]],
      [[9, 10], [13, 14], [14, 15]],
      [[10, 11], [11, 12], [15, 16], [16, 17]],
      [[9, 10], [10, 11]],
      [[11, 12], [14, 15], [15, 16]],
      [[10, 11], [13, 14]],
    ]),
  },
  {
    id: "tutor-2",
    name: "Rashad Aliyev",
    avatar: "RA",
    bio: "Physics professor with 12 years of teaching experience at both high school and university levels. Expert in mechanics, thermodynamics, and optics. Uses practical demonstrations and real-world examples to explain abstract concepts.",
    subjects: ["Physics", "Mathematics"],
    hourlyRate: 45,
    currency: "AZN",
    rating: 4.6,
    reviewCount: 89,
    experience: 12,
    languages: ["az", "en"],
    availability: generateAvailability([
      [[10, 11], [11, 12], [14, 15]],
      [[9, 10], [10, 11], [15, 16], [16, 17]],
      [[11, 12], [13, 14]],
      [[10, 11], [14, 15], [15, 16]],
      [[9, 10], [10, 11], [11, 12]],
      [[13, 14], [14, 15]],
      [[10, 11], [11, 12], [16, 17]],
    ]),
  },
  {
    id: "tutor-3",
    name: "Leyla Huseynova",
    avatar: "LH",
    bio: "Native English speaker with CELTA certification and 6 years of experience teaching English as a second language. Focuses on conversational fluency, business English, and IELTS preparation.",
    subjects: ["English"],
    hourlyRate: 30,
    currency: "AZN",
    rating: 4.9,
    reviewCount: 156,
    experience: 6,
    languages: ["az", "en"],
    availability: generateAvailability([
      [[9, 10], [10, 11], [11, 12], [14, 15], [15, 16]],
      [[10, 11], [11, 12], [13, 14]],
      [[9, 10], [14, 15], [15, 16], [16, 17]],
      [[10, 11], [11, 12]],
      [[9, 10], [10, 11], [14, 15], [15, 16]],
      [[11, 12], [13, 14], [14, 15]],
      [[10, 11], [15, 16], [16, 17]],
    ]),
  },
  {
    id: "tutor-4",
    name: "Orkhan Gasimov",
    avatar: "OG",
    bio: "Software engineer turned programming tutor. Teaches Python, JavaScript, and web development fundamentals. Believes in learning by building real projects. Previously worked at major tech companies.",
    subjects: ["Programming"],
    hourlyRate: 55,
    currency: "AZN",
    rating: 4.7,
    reviewCount: 73,
    experience: 5,
    languages: ["az", "en", "ru"],
    availability: generateAvailability([
      [[14, 15], [15, 16], [16, 17], [17, 18]],
      [[10, 11], [14, 15], [15, 16]],
      [[16, 17], [17, 18], [18, 19]],
      [[14, 15], [15, 16], [16, 17]],
      [[10, 11], [11, 12], [17, 18]],
      [[14, 15], [15, 16], [16, 17], [17, 18]],
      [[11, 12], [14, 15]],
    ]),
  },
  {
    id: "tutor-5",
    name: "Nigar Rzayeva",
    avatar: "NR",
    bio: "Chemistry teacher with a PhD in organic chemistry. Makes chemistry fun and understandable through visual aids and step-by-step problem solving. Prepares students for national and international olympiads.",
    subjects: ["Chemistry"],
    hourlyRate: 40,
    currency: "AZN",
    rating: 4.5,
    reviewCount: 67,
    experience: 9,
    languages: ["az", "ru"],
    availability: generateAvailability([
      [[9, 10], [10, 11], [13, 14]],
      [[11, 12], [14, 15], [15, 16]],
      [[9, 10], [10, 11]],
      [[13, 14], [14, 15], [15, 16], [16, 17]],
      [[10, 11], [11, 12], [14, 15]],
      [[9, 10], [13, 14]],
      [[10, 11], [11, 12], [15, 16]],
    ]),
  },
  {
    id: "tutor-6",
    name: "Farid Ismayilov",
    avatar: "FI",
    bio: "History enthusiast and educator specializing in world history, Azerbaijani history, and political science. Uses storytelling techniques to make historical events come alive for students of all ages.",
    subjects: ["History"],
    hourlyRate: 25,
    currency: "AZN",
    rating: 4.3,
    reviewCount: 45,
    experience: 7,
    languages: ["az", "en", "ru"],
    availability: generateAvailability([
      [[10, 11], [11, 12]],
      [[9, 10], [10, 11], [14, 15]],
      [[11, 12], [15, 16], [16, 17]],
      [[10, 11], [14, 15]],
      [[9, 10], [10, 11], [11, 12]],
      [[14, 15], [15, 16]],
      [[10, 11], [13, 14], [14, 15]],
    ]),
  },
  {
    id: "tutor-7",
    name: "Kamala Abdullayeva",
    avatar: "KA",
    bio: "Multilingual mathematics and physics tutor with experience in both Azerbaijani and Russian curricula. Specializes in preparing students for university entrance exams and international competitions.",
    subjects: ["Mathematics", "Physics"],
    hourlyRate: 50,
    currency: "AZN",
    rating: 4.9,
    reviewCount: 198,
    experience: 14,
    languages: ["az", "en", "ru"],
    availability: generateAvailability([
      [[9, 10], [10, 11], [11, 12]],
      [[14, 15], [15, 16], [16, 17]],
      [[9, 10], [10, 11], [14, 15]],
      [[11, 12], [15, 16], [16, 17]],
      [[9, 10], [10, 11]],
      [[14, 15], [15, 16], [16, 17], [17, 18]],
      [[10, 11], [11, 12]],
    ]),
  },
  {
    id: "tutor-8",
    name: "Elvin Hajiyev",
    avatar: "EH",
    bio: "Full-stack developer and computer science educator. Teaches data structures, algorithms, and modern web frameworks. Passionate about helping beginners break into the tech industry.",
    subjects: ["Programming", "Mathematics"],
    hourlyRate: 60,
    currency: "AZN",
    rating: 4.4,
    reviewCount: 52,
    experience: 4,
    languages: ["az", "en"],
    availability: generateAvailability([
      [[15, 16], [16, 17], [17, 18]],
      [[14, 15], [15, 16], [18, 19]],
      [[10, 11], [15, 16], [16, 17]],
      [[17, 18], [18, 19]],
      [[14, 15], [15, 16], [16, 17]],
      [[10, 11], [11, 12], [15, 16]],
      [[16, 17], [17, 18], [18, 19]],
    ]),
  },
  {
    id: "tutor-9",
    name: "Sabina Karimova",
    avatar: "SK",
    bio: "English language and literature specialist with a Master's degree from a UK university. Offers personalized lessons for academic writing, literature analysis, and advanced grammar.",
    subjects: ["English", "History"],
    hourlyRate: 38,
    currency: "AZN",
    rating: 4.7,
    reviewCount: 91,
    experience: 8,
    languages: ["az", "en", "ru"],
    availability: generateAvailability([
      [[9, 10], [10, 11], [14, 15]],
      [[11, 12], [13, 14], [14, 15], [15, 16]],
      [[9, 10], [10, 11]],
      [[14, 15], [15, 16], [16, 17]],
      [[10, 11], [11, 12], [13, 14]],
      [[9, 10], [14, 15], [15, 16]],
      [[11, 12], [16, 17]],
    ]),
  },
  {
    id: "tutor-10",
    name: "Tural Mammadov",
    avatar: "TM",
    bio: "Young and energetic chemistry and physics tutor. Uses modern teaching methods including interactive simulations and visual experiments. Great at explaining complex topics in simple terms.",
    subjects: ["Chemistry", "Physics"],
    hourlyRate: 32,
    currency: "AZN",
    rating: 4.2,
    reviewCount: 34,
    experience: 3,
    languages: ["az", "ru"],
    availability: generateAvailability([
      [[10, 11], [11, 12], [14, 15], [15, 16]],
      [[9, 10], [10, 11]],
      [[14, 15], [15, 16], [16, 17]],
      [[10, 11], [11, 12], [13, 14]],
      [[15, 16], [16, 17], [17, 18]],
      [[9, 10], [10, 11], [14, 15]],
      [[11, 12], [13, 14], [14, 15]],
    ]),
  },
  {
    id: "tutor-11",
    name: "Gunel Hasanova",
    avatar: "GH",
    bio: "Dedicated programming instructor focusing on beginner-friendly Python and JavaScript courses. Creates structured learning paths that take students from zero to building their own applications.",
    subjects: ["Programming"],
    hourlyRate: 42,
    currency: "AZN",
    rating: 4.6,
    reviewCount: 63,
    experience: 5,
    languages: ["az", "en"],
    availability: generateAvailability([
      [[10, 11], [11, 12], [15, 16]],
      [[14, 15], [15, 16], [16, 17]],
      [[10, 11], [11, 12]],
      [[15, 16], [16, 17], [17, 18]],
      [[9, 10], [10, 11], [14, 15]],
      [[11, 12], [15, 16], [16, 17]],
      [[10, 11], [14, 15], [15, 16]],
    ]),
  },
  {
    id: "tutor-12",
    name: "Vugar Nasirov",
    avatar: "VN",
    bio: "Veteran mathematics teacher with extensive experience in competition math and advanced calculus. Known for his patient approach and ability to identify and address individual student weaknesses.",
    subjects: ["Mathematics"],
    hourlyRate: 75,
    currency: "AZN",
    rating: 5.0,
    reviewCount: 210,
    experience: 15,
    languages: ["az", "en", "ru"],
    availability: generateAvailability([
      [[9, 10], [10, 11]],
      [[9, 10], [10, 11], [11, 12]],
      [[14, 15], [15, 16]],
      [[9, 10], [10, 11]],
      [[14, 15], [15, 16], [16, 17]],
      [[9, 10], [10, 11]],
      [[11, 12], [14, 15]],
    ]),
  },
];

// Helper functions

export function getTutorById(id: string): Tutor | undefined {
  return tutors.find((tutor) => tutor.id === id);
}

export function getAllSubjects(): string[] {
  const subjectSet = new Set<string>();
  tutors.forEach((tutor) => {
    tutor.subjects.forEach((subject) => subjectSet.add(subject));
  });
  return Array.from(subjectSet).sort();
}

export function getMaxPrice(): number {
  return Math.max(...tutors.map((tutor) => tutor.hourlyRate));
}
