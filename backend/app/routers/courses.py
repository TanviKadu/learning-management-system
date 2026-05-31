from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session, joinedload

from app.auth.dependencies import get_current_user, require_roles
from app.database import get_db
from app.models import Course, Enrollment, Lesson, Progress, User
from app.schemas import (
    CourseCreate,
    CourseListOut,
    CourseOut,
    CourseUpdate,
    EnrollmentOut,
    LessonCreate,
    LessonOut,
)
from app.utils.files import save_upload_file

router = APIRouter(prefix="/courses", tags=["Courses"])


@router.get("", response_model=list[CourseListOut])
def get_courses(
    search: str = "",
    category: str = "",
    page: int = Query(1, ge=1),
    limit: int = Query(8, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Course)

    if search:
        query = query.filter(
            Course.title.ilike(f"%{search}%")
        )

    if category:
        query = query.filter(
            Course.category == category
        )

    # FIX FOR PAGINATION
    query = query.order_by(Course.id.desc())

    courses = (
        query
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return courses


@router.get("/student/enrolled", response_model=list[EnrollmentOut])
def my_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("student"))
):
    return (
        db.query(Enrollment)
        .options(joinedload(Enrollment.course))
        .filter_by(student_id=current_user.id)
        .all()
    )


@router.get("/instructor/mine", response_model=list[CourseListOut])
def instructor_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("instructor", "admin"))
):
    if current_user.role == "admin":
        return db.query(Course).all()

    return (
        db.query(Course)
        .filter(Course.instructor_id == current_user.id)
        .all()
    )


@router.post("", response_model=CourseOut)
def create_course(
    course_data: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    course = Course(
        **course_data.model_dump(),
        instructor_id=current_user.id
    )

    db.add(course)
    db.commit()
    db.refresh(course)

    return course


@router.put("/{course_id}", response_model=CourseOut)
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    course = (
        db.query(Course)
        .filter(Course.id == course_id)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if (
        current_user.role != "admin"
        and course.instructor_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can edit only your own courses"
        )

    for key, value in course_data.model_dump(
        exclude_unset=True
    ).items():
        setattr(course, key, value)

    db.commit()
    db.refresh(course)

    return course


@router.delete("/{course_id}")
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    course = (
        db.query(Course)
        .filter(Course.id == course_id)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if (
        current_user.role != "admin"
        and course.instructor_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can delete only your own courses"
        )

    db.delete(course)
    db.commit()

    return {"message": "Course deleted"}


@router.post("/{course_id}/thumbnail")
def upload_thumbnail(
    course_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    course = (
        db.query(Course)
        .filter(Course.id == course_id)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if (
        current_user.role != "admin"
        and course.instructor_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can upload only to your own courses"
        )

    course.thumbnail = save_upload_file(
        file,
        "thumbnails"
    )

    db.commit()

    return {"thumbnail": course.thumbnail}


@router.post("/{course_id}/lessons", response_model=LessonOut)
def create_lesson(
    course_id: int,
    lesson_data: LessonCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    course = (
        db.query(Course)
        .filter(Course.id == course_id)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if (
        current_user.role != "admin"
        and course.instructor_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can add lessons only to your own courses"
        )

    lesson = Lesson(
        **lesson_data.model_dump(),
        course_id=course_id
    )

    db.add(lesson)
    db.commit()
    db.refresh(lesson)

    return lesson


@router.delete("/lessons/{lesson_id}")
def delete_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    lesson = (
        db.query(Lesson)
        .join(Course)
        .filter(Lesson.id == lesson_id)
        .first()
    )

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    if (
        current_user.role != "admin"
        and lesson.course.instructor_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can delete only your own lessons"
        )

    db.delete(lesson)
    db.commit()

    return {"message": "Lesson deleted"}


@router.post("/{course_id}/enroll")
def enroll_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(
            status_code=403,
            detail="Only students can enroll"
        )

    if not db.query(Course).filter(
        Course.id == course_id
    ).first():
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    existing = (
        db.query(Enrollment)
        .filter_by(
            student_id=current_user.id,
            course_id=course_id
        )
        .first()
    )

    if existing:
        return {"message": "Already enrolled"}

    enrollment = Enrollment(
        student_id=current_user.id,
        course_id=course_id
    )

    db.add(enrollment)
    db.commit()

    return {"message": "Enrollment successful"}


@router.post("/progress")
def update_progress(
    progress_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("student"))
):
    lesson_id = progress_data.get("lesson_id")

    completed = bool(
        progress_data.get("completed", True)
    )

    lesson = (
        db.query(Lesson)
        .filter(Lesson.id == lesson_id)
        .first()
    )

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    progress = (
        db.query(Progress)
        .filter_by(
            student_id=current_user.id,
            lesson_id=lesson_id
        )
        .first()
    )

    if not progress:
        progress = Progress(
            student_id=current_user.id,
            lesson_id=lesson_id,
            completed=completed
        )

        db.add(progress)

    else:
        progress.completed = completed

    db.commit()

    return {"message": "Progress updated"}


@router.get("/{course_id}", response_model=CourseOut)
def get_course(
    course_id: int,
    db: Session = Depends(get_db)
):
    course = (
        db.query(Course)
        .options(joinedload(Course.lessons))
        .filter(Course.id == course_id)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    return course


@router.get("/{course_id}/students")
def course_students(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "instructor")),
):
    course = (
        db.query(Course)
        .filter(Course.id == course_id)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if (
        current_user.role != "admin"
        and course.instructor_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can view only your own students"
        )

    enrollments = (
        db.query(Enrollment)
        .options(joinedload(Enrollment.student))
        .filter_by(course_id=course_id)
        .all()
    )

    return [
        {
            "id": item.student.id,
            "name": item.student.name,
            "email": item.student.email,
        }
        for item in enrollments
    ]
