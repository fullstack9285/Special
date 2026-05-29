export interface Course {
  id: string;
  title: string;
  category: string;
  price: number | "FREE";
  rating: number;
  reviewsCount: number;
  instructorName: string;
  instructorAvatar: string;
  lessonsCount: number;
  image: string; // Placeholder background color class or image
}

export const courses: Course[] = [
  {
    id: "course-1",
    title: "WordPress Development Course for Plugins and Themes",
    category: "Development",
    price: 47.00,
    rating: 4.9,
    reviewsCount: 74,
    instructorName: "Daniel",
    instructorAvatar: "D",
    lessonsCount: 12,
    image: "bg-gradient-to-r from-blue-500 to-indigo-600"
  },
  {
    id: "course-2",
    title: "Master Google Docs: Free online documents for personal use",
    category: "Development",
    price: 49.00,
    rating: 4.9,
    reviewsCount: 38,
    instructorName: "Mark Henry",
    instructorAvatar: "MH",
    lessonsCount: 11,
    image: "bg-gradient-to-r from-emerald-500 to-teal-600"
  },
  {
    id: "course-3",
    title: "Write Better Emails: Tactics for Smarter Team Communication",
    category: "Business",
    price: "FREE",
    rating: 4.8,
    reviewsCount: 55,
    instructorName: "Janice Lora",
    instructorAvatar: "JL",
    lessonsCount: 15,
    image: "bg-gradient-to-r from-rose-500 to-pink-600"
  },
  {
    id: "course-4",
    title: "Python and Django Full Stack Web Developer Bootcamp",
    category: "Development",
    price: 48.00,
    rating: 4.9,
    reviewsCount: 76,
    instructorName: "Aysel Mammadova",
    instructorAvatar: "AM",
    lessonsCount: 20,
    image: "bg-gradient-to-r from-orange-500 to-amber-600"
  },
  {
    id: "course-5",
    title: "Data Science Real-Life Data Science Exercises Included",
    category: "Data Science",
    price: 47.00,
    rating: 4.8,
    reviewsCount: 16,
    instructorName: "Daniel",
    instructorAvatar: "D",
    lessonsCount: 10,
    image: "bg-gradient-to-r from-indigo-500 to-purple-600"
  },
  {
    id: "course-6",
    title: "Become a Super Human: Naturally and Safety Boost",
    category: "Life Style",
    price: 47.00,
    rating: 4.7,
    reviewsCount: 32,
    instructorName: "Daniel",
    instructorAvatar: "D",
    lessonsCount: 12,
    image: "bg-gradient-to-r from-violet-500 to-fuchsia-600"
  }
];

export const categories = [
  { name: "Development", count: "Take your journey with this course", icon: "💻" },
  { name: "Business", count: "Take your journey with this course", icon: "💼" },
  { name: "Data Science", count: "Discover the data science", icon: "📊" },
  { name: "Marketing", count: "Take up your self in the next level", icon: "🔍" },
  { name: "Life Styles", count: "Improved your life style course", icon: "🏕️" },
  { name: "Photography", count: "Become the great photographer", icon: "📷" },
  { name: "Art and Design", count: "Grow your design skills", icon: "🎨" },
  { name: "Health and Fitness", count: "Enjoy the health life with fitness", icon: "🏃" },
  { name: "Music", count: "Improve your self with music", icon: "🎵" }
];
