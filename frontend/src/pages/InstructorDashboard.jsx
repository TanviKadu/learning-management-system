import { useEffect, useState } from "react";

import CourseCard from "../components/CourseCard";
import StatCard from "../components/StatCard";
import { DashboardShell } from "../layouts/AppLayout";
import api from "../services/api";

const emptyCourse = {
  title: "",
  description: "",
  category: "Programming",
  thumbnail: "",
};

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyCourse);
  const [editingId, setEditingId] = useState(null);

  const [lesson, setLesson] = useState({
    course_id: "",
    title: "",
    content: "",
    video_url: "",
  });

  const [students, setStudents] = useState([]);

  function loadCourses() {
    api.get("/courses/instructor/mine").then((res) => {
      setCourses(res.data);
    });
  }

  useEffect(() => {
    loadCourses();
  }, []);

  async function createCourse(e) {
    e.preventDefault();

    const payload = {
      ...form,
    };

    if (editingId) {
      await api.put(`/courses/${editingId}`, payload);
      setEditingId(null);
    } else {
      await api.post("/courses", payload);
    }

    setForm(emptyCourse);
    loadCourses();
  }

  async function addLesson(e) {
    e.preventDefault();

    await api.post(`/courses/${lesson.course_id}/lessons`, {
      title: lesson.title,
      content: lesson.content,
      video_url: lesson.video_url,
    });

    setLesson({
      course_id: "",
      title: "",
      content: "",
      video_url: "",
    });

    loadCourses();
  }

  async function deleteCourse(id) {
    await api.delete(`/courses/${id}`);
    loadCourses();
  }

  function startEdit(course) {
    setEditingId(course.id);

    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
      thumbnail: course.thumbnail || "",
    });
  }

  async function viewStudents(id) {
    const res = await api.get(`/courses/${id}/students`);
    setStudents(res.data);
  }

  return (
    <DashboardShell
      title="Instructor Panel"
      links={[
        { label: "Courses", href: "#courses" },
        { label: "Create", href: "#create" },
      ]}
    >
      <div className="space-y-6">

        {/* STATS */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="My Courses" value={courses.length} />
          <StatCard label="Lessons" value="Upload" />
          <StatCard label="Quizzes" value="MCQ" />
        </div>

        {/* QUIZ BUTTON */}
        <div className="surface p-4">
          <a className="btn-primary" href="/instructor/quizzes">
            Create / Manage Quizzes
          </a>
        </div>

        {/* CREATE COURSE + LESSON */}
        <section id="create" className="grid gap-5 lg:grid-cols-2">

          {/* CREATE COURSE */}
          <form onSubmit={createCourse} className="surface space-y-3 p-5">

            <h2 className="text-xl font-black">
              {editingId ? "Edit Course" : "Create Course"}
            </h2>

            <input
              className="input"
              placeholder="Course title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            <textarea
              className="input"
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
              required
            />

            <input
              className="input"
              placeholder="Category"
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value,
                })
              }
              required
            />

            <input
              className="input"
              placeholder="Thumbnail Image URL"
              value={form.thumbnail}
              onChange={(e) =>
                setForm({
                  ...form,
                  thumbnail: e.target.value,
                })
              }
            />

            <button className="btn-primary">
              {editingId ? "Update Course" : "Save Course"}
            </button>
          </form>

          {/* ADD LESSON */}
          <form onSubmit={addLesson} className="surface space-y-3 p-5">

            <h2 className="text-xl font-black">
              Upload Lesson
            </h2>

            <select
              className="input"
              value={lesson.course_id}
              onChange={(e) =>
                setLesson({
                  ...lesson,
                  course_id: e.target.value,
                })
              }
              required
            >
              <option value="">Select course</option>

              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>

            <input
              className="input"
              placeholder="Lesson title"
              value={lesson.title}
              onChange={(e) =>
                setLesson({
                  ...lesson,
                  title: e.target.value,
                })
              }
              required
            />

            <textarea
              className="input"
              placeholder="Lesson content"
              value={lesson.content}
              onChange={(e) =>
                setLesson({
                  ...lesson,
                  content: e.target.value,
                })
              }
              required
            />

            <input
              className="input"
              placeholder="YouTube Embed URL"
              value={lesson.video_url}
              onChange={(e) =>
                setLesson({
                  ...lesson,
                  video_url: e.target.value,
                })
              }
            />

            <button className="btn-primary">
              Add Lesson
            </button>
          </form>
        </section>

        {/* COURSE VIDEOS */}
        <section className="surface p-5">

          <h2 className="text-2xl font-black mb-6">
            Course Video Tutorials
          </h2>

          {/* PYTHON */}
          <div className="mb-10">
            <h3 className="text-xl font-bold mb-2">
              Python Basics
            </h3>

            <p className="mb-4 text-slate-600">
              Learn Python variables, loops, functions,
              conditions, and beginner projects.
            </p>

            <div className="grid gap-4">

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/rfscVS0vtbw"
                title="Python 1"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/6iF8Xb7Z3wQ"
                title="Python 2"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/9Os0o3wzS_I"
                title="Python 3"
                allowFullScreen
              ></iframe>

            </div>
          </div>

          {/* WEB DEVELOPMENT */}
          <div className="mb-10">
            <h3 className="text-xl font-bold mb-2">
              Web Development Fundamentals
            </h3>

            <p className="mb-4 text-slate-600">
              Learn HTML, CSS, JavaScript,
              responsive design, and website building.
            </p>

            <div className="grid gap-4">

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/qz0aGYrrlhU"
                title="HTML"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/1PnVor36_40"
                title="CSS"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/W6NZfCO5SIk"
                title="JavaScript"
                allowFullScreen
              ></iframe>

            </div>
          </div>

          {/* MACHINE LEARNING */}
          <div className="mb-10">
            <h3 className="text-xl font-bold mb-2">
              Machine Learning
            </h3>

            <p className="mb-4 text-slate-600">
              Introduction to AI, machine learning,
              algorithms, and data models.
            </p>

            <div className="grid gap-4">

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/GwIo3gDZCVQ"
                title="ML 1"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/i_LwzRVP7bg"
                title="ML 2"
                allowFullScreen
              ></iframe>

              
            </div>
          </div>

          {/* JAVA */}
          <div className="mb-10">
            <h3 className="text-xl font-bold mb-2">
              Java Programming
            </h3>

            <p className="mb-4 text-slate-600">
              Learn Java basics, OOP concepts,
              and application development.
            </p>

            <div className="grid gap-4">

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/eIrMbAQSU34"
                title="Java 1"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/pTB0EiLXUC8"
                title="Java 2"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/xk4_1vDrzzo"
                title="Java 3"
                allowFullScreen
              ></iframe>

            </div>
          </div>

          {/* C PROGRAMMING */}
          <div className="mb-10">
            <h3 className="text-xl font-bold mb-2">
              C Programming
            </h3>

            <p className="mb-4 text-slate-600">
              Learn C language fundamentals,
              loops, arrays, and functions.
            </p>

            <div className="grid gap-4">

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/KJgsSFOSQv0"
                title="C 1"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/8PopR3x-VMY"
                title="C 2"
                allowFullScreen
              ></iframe>

              <iframe
                className="w-full h-72 rounded-xl"
                src="https://www.youtube.com/embed/ZSPZob_1TOk"
                title="C 3"
                allowFullScreen
              ></iframe>

            </div>
          </div>

        </section>

      </div>
    </DashboardShell>
  );
}