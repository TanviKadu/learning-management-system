import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import api from "../services/api";

const blankQuestion = {
  question: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  correct_option: "A",
};

export default function QuizManage() {
  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    duration_minutes: 10,
    passing_score: 50,
    is_active: true,
    questions: [{ ...blankQuestion }],
  });
  const [message, setMessage] = useState("");

  function loadData() {
    api.get("/courses/instructor/mine").then((res) => setCourses(res.data));
    api.get("/quizzes/mine").then((res) => setQuizzes(res.data));
  }

  useEffect(() => {
    loadData();
  }, []);

  function updateQuestion(index, field, value) {
    const questions = [...form.questions];
    questions[index] = { ...questions[index], [field]: value };
    setForm({ ...form, questions });
  }

  function addQuestion() {
    setForm({ ...form, questions: [...form.questions, { ...blankQuestion }] });
  }

  function removeQuestion(index) {
    setForm({ ...form, questions: form.questions.filter((_, itemIndex) => itemIndex !== index) });
  }

  async function saveQuiz(e) {
    e.preventDefault();
    setMessage("");
    await api.post(`/quizzes/courses/${selectedCourse}`, {
      ...form,
      duration_minutes: Number(form.duration_minutes),
      passing_score: Number(form.passing_score),
    });
    setMessage("Quiz saved successfully");
    setForm({
      title: "",
      description: "",
      duration_minutes: 10,
      passing_score: 50,
      is_active: true,
      questions: [{ ...blankQuestion }],
    });
    loadData();
  }

  async function deleteQuiz(id) {
    await api.delete(`/quizzes/${id}`);
    loadData();
  }

  return (
    <div className="grid animate-fade-up gap-6 xl:grid-cols-[1fr_360px]">
      <form onSubmit={saveQuiz} className="surface space-y-5 p-5">
        <div>
          <span className="eyebrow">Instructor tools</span>
          <h1 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">Create MCQ Quiz</h1>
          <p className="text-sm text-slate-500">Creating a new quiz for a course replaces the old quiz for that course.</p>
        </div>
        {message && <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-700">{message}</div>}

        <select className="input" value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} required>
          <option value="">Select course</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
        <input className="input" placeholder="Quiz title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea className="input" placeholder="Quiz description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

        <div className="grid gap-3 sm:grid-cols-3">
          <input className="input" type="number" min="1" max="180" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} />
          <input className="input" type="number" min="0" max="100" value={form.passing_score} onChange={(e) => setForm({ ...form, passing_score: e.target.value })} />
          <label className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-3 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950/70">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Active
          </label>
        </div>

        {form.questions.map((question, index) => (
          <div key={index} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-950 dark:text-white">Question {index + 1}</h2>
              {form.questions.length > 1 && <button type="button" className="btn-secondary px-3" onClick={() => removeQuestion(index)}><Trash2 size={16} /></button>}
            </div>
            <textarea className="input" placeholder="Question" value={question.question} onChange={(e) => updateQuestion(index, "question", e.target.value)} required />
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input" placeholder="Option A" value={question.option_a} onChange={(e) => updateQuestion(index, "option_a", e.target.value)} required />
              <input className="input" placeholder="Option B" value={question.option_b} onChange={(e) => updateQuestion(index, "option_b", e.target.value)} required />
              <input className="input" placeholder="Option C" value={question.option_c} onChange={(e) => updateQuestion(index, "option_c", e.target.value)} required />
              <input className="input" placeholder="Option D" value={question.option_d} onChange={(e) => updateQuestion(index, "option_d", e.target.value)} required />
            </div>
            <select className="input" value={question.correct_option} onChange={(e) => updateQuestion(index, "correct_option", e.target.value)}>
              <option value="A">Correct: A</option>
              <option value="B">Correct: B</option>
              <option value="C">Correct: C</option>
              <option value="D">Correct: D</option>
            </select>
          </div>
        ))}

        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={addQuestion}><Plus size={16} /> Add Question</button>
          <button className="btn-primary">Save Quiz</button>
        </div>
      </form>

      <aside className="surface h-fit p-5 xl:sticky xl:top-24">
        <h2 className="mb-4 text-xl font-black text-slate-950 dark:text-white">My Quizzes</h2>
        <div className="space-y-3">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="rounded-xl border border-slate-200 bg-white/70 p-3 transition hover:border-blue-200 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-500/40">
              <p className="font-bold text-slate-950 dark:text-white">{quiz.title}</p>
              <p className="text-sm text-slate-500">{quiz.questions.length} questions - {quiz.duration_minutes} min - Pass {quiz.passing_score}%</p>
              <button className="btn-secondary mt-3 w-full" onClick={() => deleteQuiz(quiz.id)}>Delete</button>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
