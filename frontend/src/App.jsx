
import { Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import CourseDetails from "./pages/CourseDetails";
import Home from "./pages/Home";
import InstructorDashboard from "./pages/InstructorDashboard";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import QuizPage from "./pages/QuizPage.jsx";
import QuizManage from "./pages/QuizManage";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/courses/:id/quiz" element={<ProtectedRoute roles={["student","admin"]}><QuizPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/student" element={<ProtectedRoute roles={["student"]}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/instructor" element={<ProtectedRoute roles={["instructor", "admin"]}><InstructorDashboard /></ProtectedRoute>} />
        <Route path="/instructor/quizzes" element={<ProtectedRoute roles={["instructor", "admin"]}><QuizManage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}
