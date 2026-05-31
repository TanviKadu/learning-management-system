from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.auth.dependencies import get_current_user, require_roles
from app.database import get_db
from app.models import Course, Enrollment, Quiz, QuizAttempt, QuizQuestion, User
from app.schemas import (
    LeaderboardItem,
    QuizAttemptOut,
    QuizCreate,
    QuizOut,
    QuizQuestionCreate,
    QuizQuestionOut,
    QuizQuestionUpdate,
    QuizResult,
    QuizSubmit,
    QuizUpdate,
)

router = APIRouter(prefix="/quizzes", tags=["Quizzes"])


def get_owned_course(db: Session, course_id: int, current_user: User) -> Course:
    course = db.query(Course).filter(Course.id == course_id).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    if current_user.role != "admin" and course.instructor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can manage only your own course quiz",
        )

    return course


def get_manageable_quiz(db: Session, quiz_id: int, current_user: User) -> Quiz:
    quiz = (
        db.query(Quiz)
        .options(joinedload(Quiz.course))
        .filter(Quiz.id == quiz_id)
        .first()
    )

    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    if current_user.role != "admin" and quiz.course.instructor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can manage only your own quiz",
        )

    return quiz


@router.post("/courses/{course_id}", response_model=QuizOut)
def create_or_replace_quiz(
    course_id: int,
    quiz_data: QuizCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    get_owned_course(db, course_id, current_user)

    if len(quiz_data.questions) == 0:
        raise HTTPException(
            status_code=400,
            detail="Quiz must have at least one question",
        )

    old_quiz = db.query(Quiz).filter(Quiz.course_id == course_id).first()

    if old_quiz:
        db.delete(old_quiz)
        db.commit()

    quiz = Quiz(
        title=quiz_data.title,
        description=quiz_data.description,
        duration_minutes=quiz_data.duration_minutes,
        passing_score=quiz_data.passing_score,
        is_active=quiz_data.is_active,
        course_id=course_id,
    )

    db.add(quiz)
    db.flush()

    for item in quiz_data.questions:
        question = QuizQuestion(
            **item.model_dump(),
            quiz_id=quiz.id,
        )
        db.add(question)

    db.commit()
    db.refresh(quiz)

    return quiz


@router.get("/mine", response_model=list[QuizOut])
def my_quizzes(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    query = (
        db.query(Quiz)
        .options(joinedload(Quiz.questions))
        .join(Course)
    )

    if current_user.role != "admin":
        query = query.filter(Course.instructor_id == current_user.id)

    return query.order_by(Quiz.created_at.desc()).all()


@router.get("/courses/{course_id}", response_model=QuizOut)
def get_course_quiz(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = (
        db.query(Quiz)
        .options(joinedload(Quiz.questions))
        .filter(Quiz.course_id == course_id)
        .first()
    )

    if not quiz or not quiz.is_active:
        raise HTTPException(status_code=404, detail="Quiz not found")

    if current_user.role == "student":
        enrolled = (
            db.query(Enrollment)
            .filter_by(
                student_id=current_user.id,
                course_id=course_id,
            )
            .first()
        )

        if not enrolled:
            raise HTTPException(
                status_code=403,
                detail="Enroll in this course before taking the quiz",
            )

    return quiz


@router.get("/{quiz_id}/attempt-status")
def attempt_status(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "student":
      return {
        "attempted": False,
        "attempt": None,
    }

    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()

    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    enrolled = (
        db.query(Enrollment)
        .filter_by(
            student_id=current_user.id,
            course_id=quiz.course_id,
        )
        .first()
    )

    if not enrolled:
        raise HTTPException(
            status_code=403,
            detail="Enroll in this course before taking the quiz",
        )

    attempt = (
        db.query(QuizAttempt)
        .filter_by(
            student_id=current_user.id,
            quiz_id=quiz_id,
        )
        .first()
    )

    return {
        "attempted": attempt is not None,
        "attempt": attempt,
    }


@router.post("/{quiz_id}/submit", response_model=QuizResult)
def submit_quiz(
    quiz_id: int,
    submission: QuizSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "student":
        raise HTTPException(
            status_code=403,
            detail="Only students can submit quizzes",
        )

    quiz = (
        db.query(Quiz)
        .options(joinedload(Quiz.questions))
        .filter(Quiz.id == quiz_id)
        .first()
    )

    if not quiz or not quiz.is_active:
        raise HTTPException(status_code=404, detail="Quiz not found")

    if not quiz.questions:
        raise HTTPException(
            status_code=400,
            detail="Quiz has no questions",
        )

    enrolled = (
        db.query(Enrollment)
        .filter_by(
            student_id=current_user.id,
            course_id=quiz.course_id,
        )
        .first()
    )

    if not enrolled:
        raise HTTPException(
            status_code=403,
            detail="Enroll in this course before taking the quiz",
        )

    existing_attempt = (
        db.query(QuizAttempt)
        .filter_by(
            student_id=current_user.id,
            quiz_id=quiz_id,
        )
        .first()
    )

    if existing_attempt:
        raise HTTPException(
            status_code=409,
            detail="You have already attempted this quiz",
        )

    if submission.time_taken_seconds > quiz.duration_minutes * 60 + 30:
        raise HTTPException(
            status_code=400,
            detail="Quiz time limit exceeded",
        )

    answer_map = {
        answer.question_id: answer.selected_option
        for answer in submission.answers
    }

    score = 0

    for question in quiz.questions:
        if (
            answer_map.get(question.id)
            == question.correct_option.upper()
        ):
            score += 1

    total = len(quiz.questions)

    percentage = round((score / total) * 100) if total else 0

    passed = percentage >= quiz.passing_score

    attempt = QuizAttempt(
        student_id=current_user.id,
        quiz_id=quiz.id,
        score=score,
        total_questions=total,
        percentage=percentage,
        passed=passed,
        time_taken_seconds=submission.time_taken_seconds,
    )

    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return {
        "attempt_id": attempt.id,
        "score": score,
        "total_questions": total,
        "percentage": percentage,
        "passing_score": quiz.passing_score,
        "passed": passed,
        "time_taken_seconds": attempt.time_taken_seconds,
    }


@router.get("/{quiz_id}/leaderboard", response_model=list[LeaderboardItem])
def leaderboard(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()

    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    attempts = (
        db.query(QuizAttempt)
        .options(joinedload(QuizAttempt.student))
        .filter(QuizAttempt.quiz_id == quiz_id)
        .order_by(
            QuizAttempt.percentage.desc(),
            QuizAttempt.time_taken_seconds.asc(),
            QuizAttempt.attempted_at.asc(),
        )
        .limit(20)
        .all()
    )

    return [
        {
            "rank": index + 1,
            "student_name": attempt.student.name,
            "score": attempt.score,
            "total_questions": attempt.total_questions,
            "percentage": attempt.percentage,
            "passed": attempt.passed,
            "time_taken_seconds": attempt.time_taken_seconds,
            "attempted_at": attempt.attempted_at,
        }
        for index, attempt in enumerate(attempts)
    ]