
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle, PlayCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function CourseDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get(`/courses/${id}`).then((res) => {
      setCourse(res.data);
    });
  }, [id]);

  async function enroll() {
    const res = await api.post(`/courses/${id}/enroll`);
    setMessage(res.data.message);
  }

  async function markDone(lessonId) {
    await api.post("/courses/progress", {
      lesson_id: lessonId,
      completed: true,
    });

    setMessage("Lesson marked as completed");
  }

  if (!course) {
    return (
      <div className="p-10 text-center text-2xl font-bold">
        Loading Course...
      </div>
    );
  }

  const title = course.title.toLowerCase();

  let relatedVideos = [];

  /* PYTHON */
  if (title.includes("python")) {
    relatedVideos = [
      {
        title: "Python Introduction",
        description:
          "Learn Python basics including variables, loops, and functions.",
        url: "https://www.youtube.com/embed/rfscVS0vtbw",
      },
      {
        title: "Python Full Course",
        description:
          "Complete Python programming tutorial for beginners.",
        url: "https://www.youtube.com/embed/_uQrJ0TkZlc",
      },
      {
        title: "Python Projects",
        description:
          "Build beginner-friendly Python projects step by step.",
        url: "https://www.youtube.com/embed/kqtD5dpn9C8",
      },
    ];
  }

  /* WEB DEVELOPMENT */
  else if (title.includes("web")) {
    relatedVideos = [
      {
        title: "HTML Tutorial",
        description:
          "Learn HTML structure and webpage creation.",
        url: "https://www.youtube.com/embed/qz0aGYrrlhU",
      },
      {
        title: "CSS Tutorial",
        description:
          "Learn CSS styling and responsive web design.",
        url: "https://www.youtube.com/embed/1PnVor36_40",
      },
      {
        title: "JavaScript Tutorial",
        description:
          "Learn JavaScript basics and website interactivity.",
        url: "https://www.youtube.com/embed/W6NZfCO5SIk",
      },
    ];
  }

  /* MACHINE LEARNING */
  else if (title.includes("machine")) {
    relatedVideos = [
      {
        title: "Machine Learning Basics",
        description:
          "Introduction to machine learning and AI concepts.",
        url: "https://www.youtube.com/embed/GwIo3gDZCVQ",
      },
      {
        title: "ML Algorithms",
        description:
          "Understand machine learning algorithms and models.",
        url: "https://www.youtube.com/embed/i_LwzRVP7bg",
      },
      {
        title: "AI and Deep Learning",
        description:
          "Learn neural networks and deep learning basics.",
        url: "https://www.youtube.com/embed/aircAruvnKk",
      },
    ];
  }

  /* UI UX */
  else if (title.includes("ui") || title.includes("ux")) {
    relatedVideos = [
      {
        title: "UI Design Basics",
        description:
          "Learn user interface design principles.",
        url: "https://www.youtube.com/embed/c9Wg6Cb_YlU",
      },
      {
        title: "UX Design Course",
        description:
          "Learn user experience and wireframing.",
        url: "https://www.youtube.com/embed/jwCmIBJ8Jtc",
      },
      {
        title: "Figma UI Design",
        description:
          "Create professional UI designs using Figma.",
        url: "https://www.youtube.com/embed/FTFaQWZBqQ8",
      },
    ];
  }

  /* JAVA */
  else if (title.includes("java")) {
    relatedVideos = [
      {
        title: "Java Basics",
        description:
          "Learn Java syntax, variables, and loops.",
        url: "https://www.youtube.com/embed/eIrMbAQSU34",
      },
      {
        title: "Java OOP",
        description:
          "Understand object-oriented programming in Java.",
        url: "https://www.youtube.com/embed/grEKMHGYyns",
      },
      {
        title: "Java Projects",
        description:
          "Build Java applications and projects.",
        url: "https://www.youtube.com/embed/A74TOX803D0",
      },
    ];
  }

  /* C PROGRAMMING */
  else if (title.includes("c programming") || title === "c") {
    relatedVideos = [
      {
        title: "C Programming Basics",
        description:
          "Learn variables, loops, and functions in C.",
        url: "https://www.youtube.com/embed/KJgsSFOSQv0",
      },
      {
        title: "C Arrays and Functions",
        description:
          "Learn arrays, pointers, and functions in C.",
        url: "https://www.youtube.com/embed/irqbmMNs2Bo",
      },
      {
        title: "Advanced C Programming",
        description:
          "Understand advanced C programming concepts.",
        url: "https://www.youtube.com/embed/ZSPZob_1TOk",
      },
    ];
  }

  /* DATA ANALYTICS */
  else if (title.includes("data")) {
    relatedVideos = [
      {
        title: "Data Analytics Introduction",
        description:
          "Learn data analysis and visualization basics.",
        url: "https://www.youtube.com/embed/r-uOLxNrNk8",
      },
      {
        title: "Excel for Data Analytics",
        description:
          "Learn Excel dashboards and reporting.",
        url: "https://www.youtube.com/embed/GPVsHOlRBBI",
      },
      {
        title: "Power BI Tutorial",
        description:
          "Create interactive analytics dashboards.",
        url: "https://www.youtube.com/embed/ua-CiDNNj30",
      },
    ];
  }
  
  /* .NET */
  else if (
    title.includes(".net") ||
    title.includes("dotnet") ||
    title.includes("asp.net") ||
    title.includes("net")
  ) {
    relatedVideos = [
      {
        title: ".NET Basics",
        description:
          "Learn .NET framework and C# basics.",
        url: "https://www.youtube.com/embed/GhQdlIFylQ8",
      },

      {
        title: "ASP.NET Core Tutorial",
        description:
          "Learn ASP.NET Core web development step by step.",
        url: "https://www.youtube.com/embed/fmvcAzHpsk",
      },

      {
        title: "C# Full Course",
        description:
          "Learn C# programming for .NET development.",
        url: "https://www.youtube.com/embed/gfkTfcpWqAY",
      },
    ];
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

      {/* LEFT SIDE */}
      <section className="space-y-6">

        {/* COURSE IMAGE */}
        <img
          className="h-72 w-full rounded-xl object-cover shadow-xl"
          src={
            course.thumbnail?.startsWith("/uploads")
              ? `http://127.0.0.1:8000${course.thumbnail}`
              : course.thumbnail
          }
          alt={course.title}
        />

        {/* COURSE DETAILS */}
        <div>
          <span className="rounded bg-blue-100 px-3 py-1 text-sm font-bold text-blue-700">
            {course.category}
          </span>

          <h1 className="mt-3 text-4xl font-black">
            {course.title}
          </h1>

          <p className="mt-4 text-lg leading-7 text-slate-600">
            {course.description}
          </p>

<div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
  <div className="rounded-xl bg-blue-100 p-4 text-center">
    <h3 className="text-2xl font-black text-blue-700">10+</h3>
    <p className="text-sm">Lessons</p>
  </div>

  <div className="rounded-xl bg-green-100 p-4 text-center">
    <h3 className="text-2xl font-black text-green-700">15</h3>
    <p className="text-sm">MCQs</p>
  </div>

  <div className="rounded-xl bg-purple-100 p-4 text-center">
    <h3 className="text-2xl font-black text-purple-700">5 Hrs</h3>
    <p className="text-sm">Duration</p>
  </div>

  <div className="rounded-xl bg-orange-100 p-4 text-center">
    <h3 className="text-2xl font-black text-orange-700">100%</h3>
    <p className="text-sm">Practical</p>
  </div>
</div>

        </div>

        

        {/* RELATED VIDEOS */}
        <div className="space-y-6">

          <h2 className="text-3xl font-black">
            Related Course Videos
          </h2>

          {relatedVideos.map((video, index) => (

<div
  key={index}
  className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-xl"
>
  <h3 className="flex items-center gap-2 text-2xl font-bold text-white">
    <PlayCircle size={24} />
    {video.title}
  </h3>
              <p className="mt-3 text-slate-300 leading-7">
                {video.description}
              </p>

              <iframe
                className="mt-5 h-96 w-full rounded-xl border"
                src={video.url}
                title={video.title}
                allowFullScreen
              ></iframe>

              {user?.role === "student" && (
                <button
                  onClick={() => markDone(index + 1)}
                  className="mt-5 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white"
                >
                  <CheckCircle
                    size={18}
                    className="mr-2 inline"
                  />
                  Mark as Completed
                </button>
              )}
            </div>
          ))}

        </div>
      </section>

      {/* RIGHT SIDE */}
      <aside className="sticky top-24 h-fit rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-xl">

        <h2 className="text-2xl font-black text-white">
          Course Actions
        </h2>

        <div className="mt-5 grid gap-3">

          {user?.role === "student" && (
  message === "Already enrolled" ? (
    <div className="rounded-lg bg-green-600 py-3 text-center font-semibold text-white">
      ✓ Enrolled Successfully
    </div>
  ) : (
    <button
      className="rounded-lg bg-blue-600 py-3 font-semibold text-white"
      onClick={enroll}
    >
      Enroll Now
    </button>
  )
)}

          <Link
            to={`/courses/${id}/quiz`}
            className="rounded-lg bg-slate-900 py-3 text-center font-semibold text-white"
          >
            Open Quiz
          </Link>

        </div>

      </aside>
    </div>
  );
}

