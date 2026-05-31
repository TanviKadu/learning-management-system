from sqlalchemy.orm import Session

from app.auth.security import hash_password
from app.models import Course, Lesson, Quiz, QuizQuestion, User


def seed_database(db: Session):
    if db.query(User).first():
        return

    admin = User(name="Admin User", email="admin@example.com", role="admin", hashed_password=hash_password("admin123"))
    instructor = User(
        name="Instructor User",
        email="instructor@example.com",
        role="instructor",
        hashed_password=hash_password("instructor123"),
    )
    student = User(
        name="Student User",
        email="student@example.com",
        role="student",
        hashed_password=hash_password("student123"),
    )
    db.add_all([admin, instructor, student])
    db.flush()

    python_course = Course(
        title="Python Basics",
        description="Learn variables, functions, loops, and beginner Python project ideas.",
        category="Programming",
        thumbnail="https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=900&q=80",
        instructor_id=instructor.id,
    )
    web_course = Course(
        title="Web Development Fundamentals",
        description="Understand HTML, CSS, JavaScript, and how modern websites work.",
        category="Web Development",
        thumbnail="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80",
        instructor_id=instructor.id,
    )
    db.add_all([python_course, web_course])
    db.flush()

    db.add_all(
        [
            Lesson(title="Introduction to Python", content="Python is a beginner-friendly programming language.", video_url="https://www.youtube.com/embed/kqtD5dpn9C8", course_id=python_course.id),
            Lesson(title="Functions and Loops", content="Functions organize code. Loops repeat tasks.", video_url="https://www.youtube.com/embed/9Os0o3wzS_I", course_id=python_course.id),
            Lesson(title="HTML and CSS", content="HTML structures the page and CSS styles it.", video_url="https://www.youtube.com/embed/qz0aGYrrlhU", course_id=web_course.id),
        ]
    )

    quiz = Quiz(
        title="Python Basics Quiz",
        description="A short MCQ test for Python basics.",
        duration_minutes=5,
        passing_score=50,
        course_id=python_course.id,
    )
    db.add(quiz)
    db.flush()
    db.add_all(
        [
            QuizQuestion(
                quiz_id=quiz.id,
                question="Which symbol is used for comments in Python?",
                option_a="//",
                option_b="#",
                option_c="/* */",
                option_d="--",
                correct_option="B",
            ),
            QuizQuestion(
                quiz_id=quiz.id,
                question="Which keyword creates a function in Python?",
                option_a="func",
                option_b="function",
                option_c="def",
                option_d="method",
                correct_option="C",
            ),
        ]
    )
    db.commit()
