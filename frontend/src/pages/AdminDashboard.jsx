import { useEffect, useState } from "react";

import StatCard from "../components/StatCard";
import { DashboardShell } from "../layouts/AppLayout";
import api from "../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);

  function loadData() {
    api.get("/admin/stats").then((res) => setStats(res.data));
    api.get("/admin/users").then((res) => setUsers(res.data));
    api.get("/courses").then((res) => setCourses(res.data));
  }

  useEffect(() => {
    loadData();
  }, []);

  async function deleteUser(id) {
    await api.delete(`/admin/users/${id}`);
    loadData();
  }

  async function deleteCourse(id) {
    await api.delete(`/courses/${id}`);
    loadData();
  }

  return (
    <DashboardShell title="Admin Panel" links={[{ label: "Statistics", href: "#stats" }, { label: "Users", href: "#users" }, { label: "Courses", href: "#courses" }]}>
      <div className="space-y-6">
        <div id="stats" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Users" value={stats?.total_users ?? 0} />
          <StatCard label="Students" value={stats?.total_students ?? 0} />
          <StatCard label="Instructors" value={stats?.total_instructors ?? 0} />
          <StatCard label="Courses" value={stats?.total_courses ?? 0} />
          <StatCard label="Enrollments" value={stats?.total_enrollments ?? 0} />
        </div>

        <section id="users" className="surface p-5">
          <h2 className="mb-4 text-xl font-black text-slate-950 dark:text-white">Manage Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800"><th className="py-3">Name</th><th>Email</th><th>Role</th><th>Action</th></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950">
                    <td className="py-3 font-semibold">{user.name}</td>
                    <td>{user.email}</td>
                    <td><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold capitalize dark:bg-slate-800">{user.role}</span></td>
                    <td><button className="btn-secondary" onClick={() => deleteUser(user.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="courses" className="surface p-5">
          <h2 className="mb-4 text-xl font-black text-slate-950 dark:text-white">Manage Courses</h2>
          <div className="grid gap-3">
            {courses.map((course) => (
              <div key={course.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/70 p-4 transition hover:border-blue-200 hover:shadow-sm dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-500/40">
                <div>
                  <p className="font-bold text-slate-950 dark:text-white">{course.title}</p>
                  <p className="text-sm text-slate-500">{course.category}</p>
                </div>
                <button className="btn-secondary" onClick={() => deleteCourse(course.id)}>Delete</button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
