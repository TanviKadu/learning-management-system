import { useEffect, useState } from "react";
import { Search } from "lucide-react";

import CourseCard from "../components/CourseCard";
import api from "../services/api";

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");

  const [loadingCourses, setLoadingCourses] = useState(false);
  const [courseError, setCourseError] = useState("");

  useEffect(() => {
    fetchCourses();
  }, [search]);

  async function fetchCourses() {
    try {
      setLoadingCourses(true);
      setCourseError("");

      const params = new URLSearchParams({
        search,
      });

      const res = await api.get(
        `/courses?${params.toString()}`
      );

      const data = Array.isArray(res.data)
        ? res.data
        : [];

      setCourses(data);
    } catch (error) {
      setCourses([]);
      setCourseError(
        "Unable to load courses right now."
      );
    } finally {
      setLoadingCourses(false);
    }
  }

  function updateSearch(value) {
    setSearch(value);
  }

  return (
    <div className="space-y-10 animate-fade-up">
      {/* HERO SECTION */}
      <section className="surface grid min-h-[390px] items-center gap-8 overflow-hidden p-5 sm:p-8 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-5">
          <span className="eyebrow">
            Localhost final year project
          </span>

          <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-normal text-ink dark:text-white md:text-5xl">
            Learn skills, enroll in courses,
            and test knowledge with quizzes.
          </h1>

          <p className="max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
            A simple LMS built with FastAPI,
            SQLite, React, and Tailwind CSS.
          </p>

          <div className="flex max-w-xl items-center gap-2 rounded-xl border border-slate-200 bg-white/90 p-2.5 shadow-sm transition focus-within:border-brand focus-within:ring-4 focus-within:ring-blue-100 dark:border-slate-700 dark:bg-slate-950/80 dark:focus-within:border-teal-400 dark:focus-within:ring-teal-500/20">
            <Search
              className="text-slate-400"
              size={20}
            />

            <input
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
              placeholder="Search courses"
              value={search}
              onChange={(e) =>
                updateSearch(e.target.value)
              }
            />
          </div>
        </div>

        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80"
            alt="Students learning online"
            className="h-72 w-full rounded-xl object-cover shadow-2xl shadow-slate-300/60 dark:shadow-black/40 lg:h-80"
          />

          <div className="absolute bottom-4 left-4 rounded-xl border border-white/70 bg-white/90 px-4 py-3 text-sm font-bold text-slate-800 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100">
            Live courses and MCQ quizzes
          </div>
        </div>
      </section>

      {/* COURSES SECTION */}
      <section className="space-y-4">
        <div>
          <span className="eyebrow">
            Catalog
          </span>

          <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">
            Available Courses
          </h2>
        </div>

        {/* ERROR */}
        {courseError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
            {courseError}
          </div>
        )}

        {/* LOADING */}
        {loadingCourses ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="surface h-80 animate-pulse"
                />
              )
            )}
          </div>
        ) : courses.length > 0 ? (
          /* COURSES GRID */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
              />
            ))}
          </div>
        ) : (
          /* EMPTY */
          <div className="surface p-6 text-sm font-semibold text-slate-500 dark:text-slate-400">
            No courses found.
          </div>
        )}
      </section>
    </div>
  );
}