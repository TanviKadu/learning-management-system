from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str = "student"


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None


class UserOut(UserBase):
    id: int
    bio: Optional[str] = None
    profile_image: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class LessonBase(BaseModel):
    title: str
    content: Optional[str] = None
    video_url: Optional[str] = None


class LessonCreate(LessonBase):
    pass


class LessonOut(LessonBase):
    id: int
    course_id: int

    class Config:
        from_attributes = True


class CourseBase(BaseModel):
    title: str
    description: str
    category: str


class CourseCreate(CourseBase):
    thumbnail: Optional[str] = None


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    thumbnail: Optional[str] = None


class CourseOut(CourseBase):
    id: int
    thumbnail: Optional[str] = None
    instructor_id: int
    created_at: datetime
    lessons: List[LessonOut] = []

    class Config:
        from_attributes = True


class CourseListOut(CourseBase):
    id: int
    thumbnail: Optional[str] = None
    instructor_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class EnrollmentOut(BaseModel):
    id: int
    student_id: int
    course_id: int
    enrolled_at: datetime
    course: CourseListOut

    class Config:
        from_attributes = True


class ProgressIn(BaseModel):
    lesson_id: int
    completed: bool = True


class QuizQuestionCreate(BaseModel):
    question: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_option: str = Field(pattern="^[ABCDabcd]$")

    @field_validator("correct_option")
    @classmethod
    def uppercase_option(cls, value: str):
        return value.upper()


class QuizCreate(BaseModel):
    title: str
    description: Optional[str] = None
    duration_minutes: int = Field(default=10, ge=1, le=180)
    passing_score: int = Field(default=50, ge=0, le=100)
    is_active: bool = True
    questions: List[QuizQuestionCreate]


class QuizUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    duration_minutes: Optional[int] = Field(default=None, ge=1, le=180)
    passing_score: Optional[int] = Field(default=None, ge=0, le=100)
    is_active: Optional[bool] = None


class QuizQuestionUpdate(BaseModel):
    question: Optional[str] = None
    option_a: Optional[str] = None
    option_b: Optional[str] = None
    option_c: Optional[str] = None
    option_d: Optional[str] = None
    correct_option: Optional[str] = Field(default=None, pattern="^[ABCDabcd]$")

    @field_validator("correct_option")
    @classmethod
    def uppercase_option(cls, value: Optional[str]):
        return value.upper() if value else value


class QuizQuestionOut(BaseModel):
    id: int
    question: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str

    class Config:
        from_attributes = True


class QuizOut(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    course_id: int
    duration_minutes: int
    passing_score: int
    is_active: bool
    questions: List[QuizQuestionOut] = []

    class Config:
        from_attributes = True


class QuizAnswer(BaseModel):
    question_id: int
    selected_option: str = Field(pattern="^[ABCDabcd]$")

    @field_validator("selected_option")
    @classmethod
    def uppercase_option(cls, value: str):
        return value.upper()


class QuizSubmit(BaseModel):
    answers: List[QuizAnswer]
    time_taken_seconds: int = Field(default=0, ge=0)


class QuizResult(BaseModel):
    attempt_id: int
    score: int
    total_questions: int
    percentage: int
    passing_score: int
    passed: bool
    time_taken_seconds: int


class QuizAttemptOut(BaseModel):
    id: int
    student_id: int
    quiz_id: int
    score: int
    total_questions: int
    percentage: int
    passed: bool
    time_taken_seconds: int
    attempted_at: datetime

    class Config:
        from_attributes = True


class LeaderboardItem(BaseModel):
    rank: int
    student_name: str
    score: int
    total_questions: int
    percentage: int
    passed: bool
    time_taken_seconds: int
    attempted_at: datetime


class DashboardStats(BaseModel):
    total_users: int
    total_students: int
    total_instructors: int
    total_courses: int
    total_enrollments: int
