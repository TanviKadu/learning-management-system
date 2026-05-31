import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Send,
  Trophy,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";
import api from "../services/api";

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatDuration(totalSeconds = 0) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (!minutes) return `${seconds}s`;

  return `${minutes}m ${seconds}s`;
}

export default function QuizPage() {
  const { id } = useParams();

  const startedAtRef = useRef(Date.now());
  const autoSubmittedRef = useRef(false);

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [leaderboard, setLeaderboard] = useState([]);
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);

  const [timeLeft, setTimeLeft] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const answeredCount = useMemo(
    () => Object.keys(answers).length,
    [answers]
  );

  const totalQuestions = quiz?.questions?.length || 0;

  const alreadyAttempted = Boolean(attempt || result);

  useEffect(() => {
    let mounted = true;

    async function loadQuiz() {
      setLoading(true);
      setError("");

      try {
        const quizRes = await api.get(`/quizzes/courses/${id}`);

        if (!mounted) return;

        const loadedQuiz = quizRes.data;

        autoSubmittedRef.current = false;

        setQuiz(loadedQuiz);

        setTimeLeft(loadedQuiz.duration_minutes * 60);

        startedAtRef.current = Date.now();

        let statusRes = { data: { attempted: false } };
let leaderboardRes = { data: [] };

try {
  statusRes = await api.get(
    `/quizzes/${loadedQuiz.id}/attempt-status`
  );
} catch (e) {
  console.error("Attempt Status Error:", e);
}

try {
  leaderboardRes = await api.get(
    `/quizzes/${loadedQuiz.id}/leaderboard`
  );
} catch (e) {
  console.error("Leaderboard Error:", e);
}

        if (!mounted) return;

        setAttempt(
          statusRes.data.attempted
            ? statusRes.data.attempt
            : null
        );

        setLeaderboard(leaderboardRes.data);

      } catch (err) {
        if (!mounted) return;

        const errorMessage =
          err.response?.data?.detail ||
          "Unable to load this quiz.";

        if (errorMessage !== "Not enough permission") {
          setError(errorMessage);
        }

      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadQuiz();

    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (
      !quiz ||
      alreadyAttempted ||
      timeLeft <= 0
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((current) =>
        Math.max(current - 1, 0)
      );
    }, 1000);

    return () => window.clearInterval(timer);
  }, [quiz, alreadyAttempted, timeLeft]);

  useEffect(() => {
    if (
      !quiz ||
      alreadyAttempted ||
      timeLeft !== 0 ||
      autoSubmittedRef.current
    ) {
      return;
    }

    autoSubmittedRef.current = true;

    submitQuiz();
  }, [timeLeft, quiz, alreadyAttempted]);

  function selectAnswer(questionId, option) {
    if (alreadyAttempted) return;

    setAnswers((current) => ({
      ...current,
      [questionId]: option,
    }));
  }

  async function submitQuiz(event) {
    event?.preventDefault();

    if (
      !quiz ||
      submitting ||
      alreadyAttempted
    ) {
      return;
    }

    setSubmitting(true);

    setError("");

    try {
      const elapsedSeconds = Math.floor(
        (Date.now() - startedAtRef.current) / 1000
      );

      const res = await api.post(
        `/quizzes/${quiz.id}/submit`,
        {
          answers: Object.entries(answers).map(
            ([questionId, selectedOption]) => ({
              question_id: Number(questionId),
              selected_option: selectedOption,
            })
          ),

          time_taken_seconds: elapsedSeconds,
        }
      );

      setResult(res.data);

      const leaderboardRes = await api.get(
        `/quizzes/${quiz.id}/leaderboard`
      );

      setLeaderboard(leaderboardRes.data);

    } catch (err) {
      const errorMessage =
        err.response?.data?.detail ||
        "Unable to submit quiz.";

      if (errorMessage !== "Not enough permission") {
        setError(errorMessage);
      }

    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <p className="animate-pulse text-sm font-semibold text-slate-500">
        Loading quiz...
      </p>
    );
  }

  if (error && !quiz) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 shadow-sm">

        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle size={18} />
          {error}
        </div>

        <Link
          className="btn-secondary mt-4"
          to={`/courses/${id}`}
        >
          Back to course
        </Link>

      </div>
    );
  }

  return (
    <div className="grid animate-fade-up gap-6 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_350px]">

      {/* LEFT SIDE */}

      <form
        onSubmit={submitQuiz}
        className="space-y-5"
      >

        {/* HEADER */}

        <section className="surface rounded-2xl p-4 sm:p-5">

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>

              <span className="eyebrow">
                Quiz
              </span>

              <h1 className="mt-1 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
                {quiz.title}
              </h1>

              {quiz.description && (
                <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-300">
                  {quiz.description}
                </p>
              )}

            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-sm font-bold shadow-sm dark:border-slate-800 dark:bg-slate-950/70">

              <Clock size={16} />

              {alreadyAttempted
                ? "Completed"
                : formatTime(timeLeft)}

            </div>

          </div>

          {/* PROGRESS BAR */}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">

  <span>
    {alreadyAttempted
      ? `${(result || attempt)?.total_questions || totalQuestions} of ${totalQuestions} completed`
      : `${answeredCount} of ${totalQuestions} answered`}
  </span>

  <span>
    Pass mark {quiz.passing_score}%
  </span>

</div>

<div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">

  <div
    className="h-full rounded-full bg-cyan-500 transition-all duration-500"
    style={{
      width: `${
        alreadyAttempted
          ? 100
          : (answeredCount / totalQuestions) * 100
      }%`,
    }}
  ></div>

</div>
          
</section>
       

<div className="grid gap-4 sm:grid-cols-3">
  <div className="surface rounded-2xl p-4 text-center">
    <h3 className="text-3xl font-black text-cyan-500">
      {totalQuestions}
    </h3>
    <p className="text-sm text-slate-500">
      Questions
    </p>
  </div>

  <div className="surface rounded-2xl p-4 text-center">
    <h3 className="text-3xl font-black text-green-500">
      {quiz.duration_minutes}
    </h3>
    <p className="text-sm text-slate-500">
      Minutes
    </p>
  </div>

  <div className="surface rounded-2xl p-4 text-center">
    <h3 className="text-3xl font-black text-amber-500">
      {quiz.passing_score}%
    </h3>
    <p className="text-sm text-slate-500">
      Pass Mark
    </p>
  </div>
</div>



        {/* ERROR */}

        {error &&
          error !== "Not enough permission" && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

       
      {/* RESULT */}

{(result || attempt) && (
  <section
    className={`rounded-2xl border p-6 shadow-xl ${
      (result || attempt).passed
        ? "border-green-500/30 bg-green-500/10"
        : "border-red-500/30 bg-red-500/10"
    }`}
  >
    <div className="flex items-center gap-3">
      <div className="text-4xl">
  {(result || attempt).passed ? "🏆" : "❌"}
</div>

      <div>
        <h2 className="text-3xl font-black">
          Quiz Completed
        </h2>

        <p className="text-sm opacity-80">
          {result
            ? "Quiz submitted successfully"
            : "You already attempted this quiz"}
        </p>
      </div>
    </div>

    <div className="mt-6 grid gap-4 sm:grid-cols-4">

      <div className="rounded-xl bg-slate-900/40 p-4 text-center">
        <p className="text-sm text-slate-400">
          Score
        </p>

        <h3
  className={`mt-2 text-3xl font-black ${
    (result || attempt).passed
      ? "text-green-400"
      : "text-red-400"
  }`}
>
  {(result || attempt).score}/
  {(result || attempt).total_questions}
</h3>
</div>

      <div className="rounded-xl bg-slate-900/40 p-4 text-center">
        <p className="text-sm text-slate-400">
          Percentage
        </p>

        <h3 className="mt-2 text-3xl font-black">
          {(result || attempt).percentage}%
        </h3>
      </div>

      <div className="rounded-xl bg-slate-900/40 p-4 text-center">
        <p className="text-sm text-slate-400">
          Result
        </p>

        <div className="mt-3">
  <span
    className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${
      (result || attempt).passed
        ? "bg-green-500/20 text-green-400"
        : "bg-red-500/20 text-red-400"
    }`}
  >
    {(result || attempt).passed
      ? "PASSED"
      : "FAILED"}
  </span>
</div>
      </div>

      <div className="rounded-xl bg-slate-900/40 p-4 text-center">
        <p className="text-sm text-slate-400">
          Time Taken
        </p>

        <h3 className="mt-2 text-3xl font-black">
          {formatDuration(
            (result || attempt).time_taken_seconds
          )}
        </h3>
      </div>

    </div>
  
</section>
)}

{alreadyAttempted && (
  <div className="flex justify-center">
    <Link
      to={`/courses/${id}`}
      className="inline-flex items-center rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black transition hover:scale-105"
    >
      Back To Course
    </Link>
  </div>
)}
 

        {/* QUESTIONS */}

{!alreadyAttempted &&
  quiz.questions.map((question, index) => (
    <section
      key={question.id}
      className="surface surface-hover rounded-2xl p-4 sm:p-5 transition hover:shadow-xl"
    >

            <h2 className="text-lg font-black text-slate-950 dark:text-white">
  Question {index + 1} of {totalQuestions}
</h2>

            <p className="mt-2 text-slate-700 dark:text-slate-200">
              {question.question}
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">

              {[
                ["A", question.option_a],
                ["B", question.option_b],
                ["C", question.option_c],
                ["D", question.option_d],
              ].map(([option, label]) => (

                <label
                  key={option}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition duration-300 hover:scale-[1.02] ${
                    answers[question.id] === option
                      ? "border-cyan-400 bg-cyan-100 text-slate-950 shadow-lg shadow-cyan-500/20 dark:border-cyan-400 dark:bg-cyan-500/10 dark:text-white"
                      : "border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-teal-500/40 dark:hover:bg-teal-500/10"
                  } ${
                    alreadyAttempted
                      ? "cursor-default opacity-80"
                      : ""
                  }`}
                >

                  <input
                    className="mt-1"
                    type="radio"
                    name={`question-${question.id}`}
                    value={option}
                    checked={
                      answers[question.id] === option
                    }
                    onChange={() =>
                      selectAnswer(
                        question.id,
                        option
                      )
                    }
                    disabled={alreadyAttempted}
                  />

                  <span>
                    <span className="font-bold">
                      {option}.
                    </span>
                    {" "}
                    {label}
                  </span>

                </label>
              ))}

            </div>

          </section>
        ))}

        {/* SUBMIT */}

        {!alreadyAttempted && (
          <div className="surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">

            <p className="text-sm text-slate-500">
              Unanswered questions are counted as incorrect.
            </p>

            <button
              className="btn-primary transition hover:scale-105"
              disabled={submitting}
            >

              <Send size={16} />

              {submitting
                ? "Submitting..."
                : "Submit Quiz"}

            </button>

          </div>
        )}

      </form>

      {/* RIGHT SIDE */}

      <aside className="surface h-fit rounded-2xl p-5 shadow-xl border border-cyan-500/10 lg:sticky lg:top-24">

        <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">

          <div className="rounded-full bg-amber-500/10 p-2">
            <Trophy
              className="text-amber-500"
              size={22}
            />
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Leaderboard
          </h2>

        </div>

        <div className="space-y-3">

          {leaderboard.length === 0 && (
            <p className="text-sm text-slate-500">
              No attempts yet.
            </p>
          )}

          {leaderboard.map((item) => (

            <div
              key={`${item.rank}-${item.student_name}-${item.attempted_at}`}
              className="rounded-xl border border-slate-200 bg-white/70 p-3 text-sm transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-xl hover:shadow-cyan-500/20 dark:border-slate-800 dark:bg-slate-950/50"
              
            >

              <div className="flex items-center justify-between gap-3">

                <span className="font-bold">
  {item.rank === 1
    ? "🥇"
    : item.rank === 2
    ? "🥈"
    : item.rank === 3
    ? "🥉"
    : `#${item.rank}`}{" "}
  {item.student_name}
</span>

                <span
                  className={
                    item.passed
                      ? "text-green-600"
                      : "text-amber-600"
                  }
                >
                  {item.percentage}%
                </span>

              </div>

              <p className="mt-1 text-slate-500">
                {item.score}/
                {item.total_questions}
                {" - "}
                {formatDuration(
                  item.time_taken_seconds
                )}
              </p>

            </div>
          ))}

        </div>

      </aside>

    </div>
  );
}