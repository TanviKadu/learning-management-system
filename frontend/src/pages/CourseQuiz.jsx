import { useParams } from "react-router-dom";

export default function CourseQuiz() {
  const { id } = useParams();

  const questions = [
    {
      question: "What is Python?",
      options: [
        "Programming Language",
        "Database",
        "Browser",
        "Operating System",
      ],
      answer: "Programming Language",
    },

    {
      question: "Which keyword is used for function in Python?",
      options: ["function", "define", "def", "fun"],
      answer: "def",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 p-10 text-white">

      <h1 className="mb-8 text-4xl font-black">
        Course Quiz
      </h1>

      <div className="space-y-6">

        {questions.map((q, index) => (
          <div
            key={index}
            className="rounded-2xl bg-slate-900 p-6 shadow-lg"
          >
            <h2 className="text-2xl font-bold">
              {index + 1}. {q.question}
            </h2>

            <div className="mt-5 grid gap-3">

              {q.options.map((option, i) => (
                <button
                  key={i}
                  className="rounded-lg border border-slate-700 bg-slate-800 p-3 text-left hover:bg-blue-600 transition"
                >
                  {option}
                </button>
              ))}

            </div>
          </div>
        ))}

      </div>
    </div>
  );
}