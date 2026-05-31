import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import CourseCard from "../components/CourseCard";
import StatCard from "../components/StatCard";
import { DashboardShell } from "../layouts/AppLayout";
import api from "../services/api";

export default function StudentDashboard() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get("/courses/student/enrolled").then((res) => setItems(res.data));
  }, []);

  return (
    <DashboardShell title="Student Panel" links={[{ label: "My Courses", href: "#courses" }, { label: "Profile", href: "/profile" }]}>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Enrolled Courses" value={items.length} />
          <StatCard label="Completed Lessons" value="Track" />
          <StatCard label="Quizzes" value="MCQ" />
        </div>
        <div id="courses" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-2xl font-black text-slate-950 dark:text-white">My Courses</h1>
            <Link className="btn-primary" to="/">Browse Courses</Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => <CourseCard key={item.id} course={item.course} />)}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
