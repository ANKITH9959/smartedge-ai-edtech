import React, { useState } from "react";
import "./Courses.css";

const courses = [
  {
    title: "Python Programming",
    description: "Learn Python from beginner to advanced.",
    search: "Python full course for beginners freeCodeCamp",
    icon: "🐍",
  },
  {
    title: "Java Programming",
    description: "Learn Core Java, OOP and Java programming.",
    search: "Java full course for beginners freeCodeCamp",
    icon: "☕",
  },
  {
    title: "React JS",
    description: "Learn React components, hooks and projects.",
    search: "React JS full course for beginners",
    icon: "⚛️",
  },
  {
    title: "HTML and CSS",
    description: "Build beautiful websites from scratch.",
    search: "HTML CSS full course for beginners",
    icon: "🌐",
  },
  {
    title: "JavaScript",
    description: "Learn JavaScript fundamentals and projects.",
    search: "JavaScript full course for beginners",
    icon: "📜",
  },
  {
    title: "Artificial Intelligence",
    description: "Learn AI, machine learning and generative AI.",
    search: "Artificial Intelligence full course for beginners",
    icon: "🤖",
  },
  {
    title: "Business Analyst",
    description: "Learn business analysis, Excel, SQL, requirements and Agile.",
    search: "Business Analyst full course for beginners",
    icon: "📊",
  },
  {
    title: "Azure DevOps",
    description: "Learn Azure DevOps, CI/CD pipelines, Git and cloud deployment.",
    search: "Azure DevOps full course for beginners",
    icon: "☁️",
  },
];

function Courses() {
  const [showCourses, setShowCourses] = useState(false);

  return (
    <section id="courses" className="courses-section">
      <h2>Explore Our Courses</h2>

      <p className="courses-subtitle">
        Learn new skills with free YouTube video tutorials.
      </p>

      <button
        className="watch-button"
        onClick={() => setShowCourses(!showCourses)}
      >
        {showCourses ? "Hide Courses ▲" : "Explore Courses ▼"}
      </button>

      {showCourses && (
        <div className="courses-grid">
          {courses.map((course, index) => (
            <div className="course-card" key={index}>
              <div className="course-icon">{course.icon}</div>

              <h3>{course.title}</h3>

              <p>{course.description}</p>

              <a
                className="watch-button"
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(course.search)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                ▶ Watch Lessons
              </a>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Courses;
