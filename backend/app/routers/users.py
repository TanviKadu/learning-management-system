from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models import User, Enrollment, Progress, QuizAttempt
from app.schemas import UserOut, UserUpdate
from app.utils.files import save_upload_file

router = APIRouter(prefix="/users", tags=["Users"])


@router.put("/profile", response_model=UserOut)
def update_profile(
    profile_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if profile_data.name is not None:
        current_user.name = profile_data.name

    if profile_data.bio is not None:
        current_user.bio = profile_data.bio

    db.commit()
    db.refresh(current_user)

    return current_user


@router.post("/profile/image")
def upload_profile_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    current_user.profile_image = save_upload_file(file, "profiles")

    db.commit()

    return {
        "profile_image": current_user.profile_image
    }


@router.get("/stats")
def user_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    enrolled_courses = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == current_user.id)
        .count()
    )

    completed_lessons = (
        db.query(Progress)
        .filter(
            Progress.student_id == current_user.id,
            Progress.completed == True,
        )
        .count()
    )

    completed_quizzes = (
        db.query(QuizAttempt)
        .filter(
            QuizAttempt.student_id == current_user.id,
            QuizAttempt.passed == True,
        )
        .count()
    )

    return {
        "enrolled_courses": enrolled_courses,
        "completed_lessons": completed_lessons,
        "completed_quizzes": completed_quizzes,
    }