import { Link } from "react-router-dom";
import { BookOpen, Users, ArrowRight } from "lucide-react";

const fallbackImage =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80";

export default function CourseCard({ course }) {
  const image = course.thumbnail?.startsWith("/uploads")
    ? `http://127.0.0.1:8000${course.thumbnail}`
    : course.thumbnail?.includes("youtu")
    ? fallbackImage
    : course.thumbnail || fallbackImage;

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:border-slate-700 dark:bg-slate-900">
      
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={course.title}
          className="h-52 w-full object-cover transition duration-500 group-hover:scale-110"
        />

        <div className="absolute left-3 top-3 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white shadow">
          {course.category}
        </div>
      </div>

      <div className="space-y-4 p-5">
        <h3 className="line-clamp-2 text-xl font-black text-slate-900 dark:text-white">
          {course.title}
        </h3>

        <p className="line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {course.description}
        </p>

        <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm text-slate-500 dark:border-slate-700">
          <span className="flex items-center gap-2">
            <BookOpen size={16} />
            Course
          </span>

          <span className="flex items-center gap-2">
            <Users size={16} />
            LMS
          </span>
        </div>

        <Link
          to={`/courses/${course.id}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          View Details
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}