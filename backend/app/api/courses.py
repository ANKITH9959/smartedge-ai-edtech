from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List

router = APIRouter(
    prefix="/courses",
    tags=["Courses"]
)

class Course(BaseModel):
    id: int
    title: str
    description: str
    category: str
    level: str
    duration: str

class RecommendationRequest(BaseModel):
    interest: str = Field(min_length=2, max_length=100)
    level: str = "Beginner"

COURSES = [
    Course(
        id=1,
        title="Python Programming",
        description="Learn Python fundamentals and problem solving.",
        category="Programming",
        level="Beginner",
        duration="6 weeks"
    ),
    Course(
        id=2,
        title="Java Full Stack Development",
        description="Learn Java, Spring Boot, React and databases.",
        category="Web Development",
        level="Intermediate",
        duration="12 weeks"
    ),
    Course(
        id=3,
        title="Generative AI",
        description="Learn LLMs, prompt engineering and AI applications.",
        category="Artificial Intelligence",
        level="Beginner",
        duration="8 weeks"
    ),
    Course(
        id=4,
        title="React JS Development",
        description="Build modern web applications using React.",
        category="Web Development",
        level="Beginner",
        duration="6 weeks"
    ),
    Course(
        id=5,
        title="Data Science",
        description="Learn Python, data analysis and machine learning.",
        category="Data Science",
        level="Intermediate",
        duration="10 weeks"
    )
]

@router.get("/")
def get_courses():
    return {
        "success": True,
        "total": len(COURSES),
        "courses": COURSES
    }

@router.get("/{course_id}")
def get_course(course_id: int):
    for course in COURSES:
        if course.id == course_id:
            return course

    raise HTTPException(
        status_code=404,
        detail="Course not found"
    )

@router.post("/recommend")
def recommend_courses(request: RecommendationRequest):
    interest = request.interest.lower()

    matched = [
        course for course in COURSES
        if interest in course.title.lower()
        or interest in course.category.lower()
        or interest in course.description.lower()
    ]

    if not matched:
        matched = COURSES[:3]

    return {
        "success": True,
        "interest": request.interest,
        "level": request.level,
        "recommendations": matched
    }
