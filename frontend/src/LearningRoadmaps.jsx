import React, { useState } from 'react'
import './LearningRoadmaps.css'

const courses = [
  {
    id: 'python',
    name: 'Python Programming',
    icon: '🐍',
    image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800',
    description: 'Learn Python from beginner to advanced.',
    levels: {
      basic: [
        'Introduction to Python',
        'Python installation and IDE setup',
        'Variables and data types',
        'Operators and expressions',
        'Input and output',
        'If, else and elif conditions',
        'For and while loops',
        'Strings and string methods',
        'Lists and tuples',
        'Sets and dictionaries',
        'Functions basics'
      ],
      intermediate: [
        'Functions and arguments',
        'Lambda expressions',
        'List comprehensions',
        'Modules and packages',
        'File handling',
        'Exception handling',
        'Object-oriented programming',
        'Classes and objects',
        'Inheritance and polymorphism',
        'Decorators and generators',
        'Working with JSON and APIs'
      ],
      advanced: [
        'Advanced OOP concepts',
        'Iterators and generators',
        'Decorators in depth',
        'Multithreading',
        'Multiprocessing',
        'Asynchronous Python',
        'Regular expressions',
        'Unit testing with pytest',
        'Database integration',
        'FastAPI development',
        'Python application deployment'
      ],
      projects: [
        'Calculator application',
        'Number guessing game',
        'Student management system',
        'Expense tracker',
        'Weather application using API',
        'Employee management system',
        'REST API using FastAPI',
        'Python chatbot',
        'Full-stack Python application'
      ]
    }
  },
  {
    id: 'java',
    name: 'Java Full Stack',
    icon: '☕',
    image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800',
    description: 'Learn Core Java, Spring Boot and full-stack development.',
    levels: {
      basic: [
        'Introduction to Java',
        'JDK, JRE and JVM',
        'Installing Java and Eclipse',
        'Variables and data types',
        'Operators',
        'Conditional statements',
        'Loops',
        'Arrays',
        'Strings',
        'Methods',
        'Constructors',
        'Introduction to OOP'
      ],
      intermediate: [
        'Classes and objects',
        'Inheritance',
        'Polymorphism',
        'Abstraction',
        'Encapsulation',
        'Interfaces',
        'Exception handling',
        'Collections framework',
        'Generics',
        'Java 8 Lambda expressions',
        'Java 8 Streams API',
        'JDBC and SQL'
      ],
      advanced: [
        'Multithreading',
        'Concurrency',
        'Java memory management',
        'JDBC advanced concepts',
        'Maven and dependency management',
        'Spring Framework',
        'Spring Boot',
        'Spring MVC',
        'Hibernate and JPA',
        'REST API development',
        'Spring Security and JWT',
        'Microservices fundamentals'
      ],
      projects: [
        'Calculator using Java',
        'Student management system',
        'Banking management system',
        'Employee management application',
        'Spring Boot REST API',
        'Hospital appointment system',
        'JWT authentication application',
        'React + Spring Boot full-stack project'
      ]
    }
  },
  {
    id: 'web',
    name: 'Web Development',
    icon: '🌐',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
    description: 'Learn HTML, CSS, JavaScript and React.',
    levels: {
      basic: [
        'Introduction to web development',
        'How websites work',
        'HTML document structure',
        'HTML headings and paragraphs',
        'Links and images',
        'HTML lists and tables',
        'HTML forms',
        'CSS introduction',
        'CSS selectors',
        'Colors, fonts and backgrounds',
        'CSS box model'
      ],
      intermediate: [
        'CSS Flexbox',
        'CSS Grid',
        'Responsive web design',
        'Media queries',
        'JavaScript introduction',
        'Variables and data types',
        'Operators and conditions',
        'Loops and functions',
        'Arrays and objects',
        'DOM manipulation',
        'JavaScript events',
        'ES6 fundamentals'
      ],
      advanced: [
        'Advanced JavaScript',
        'Promises and async/await',
        'Fetch API',
        'JSON and REST APIs',
        'React introduction',
        'Components and props',
        'State and hooks',
        'React Router',
        'Redux fundamentals',
        'Form handling',
        'Authentication',
        'Frontend deployment'
      ],
      projects: [
        'Personal portfolio website',
        'Responsive landing page',
        'Calculator website',
        'To-do list application',
        'Weather application',
        'React student dashboard',
        'E-commerce frontend',
        'Full-stack web application'
      ]
    }
  },
  {
    id: 'sql',
    name: 'SQL and Database',
    icon: '🗄️',
    image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800',
    description: 'Learn SQL, database design and query optimization.',
    levels: {
      basic: [
        'Introduction to databases',
        'Database and DBMS concepts',
        'Tables, rows and columns',
        'CREATE DATABASE and TABLE',
        'INSERT statements',
        'SELECT statements',
        'WHERE conditions',
        'UPDATE and DELETE',
        'ORDER BY',
        'DISTINCT',
        'Basic SQL operators'
      ],
      intermediate: [
        'Primary keys',
        'Foreign keys',
        'Constraints',
        'Aggregate functions',
        'GROUP BY and HAVING',
        'INNER JOIN',
        'LEFT and RIGHT JOIN',
        'FULL OUTER JOIN',
        'Subqueries',
        'Views',
        'Normalization',
        'Relationships'
      ],
      advanced: [
        'Indexes',
        'Stored procedures',
        'Triggers',
        'Transactions',
        'ACID properties',
        'Window functions',
        'Common table expressions',
        'Query optimization',
        'Execution plans',
        'Database security',
        'Backup and recovery'
      ],
      projects: [
        'Student database',
        'Employee database',
        'Banking database',
        'Hospital management database',
        'Library management database',
        'E-commerce database design',
        'Reporting and analytics queries'
      ]
    }
  },
  {
    id: 'genai',
    name: 'Generative AI',
    icon: '🤖',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    description: 'Learn LLMs, prompt engineering, RAG and AI agents.',
    levels: {
      basic: [
        'Introduction to Artificial Intelligence',
        'What is Machine Learning?',
        'What is Deep Learning?',
        'What is Generative AI?',
        'Difference between AI, ML and Generative AI',
        'Introduction to Large Language Models',
        'How ChatGPT works',
        'Introduction to tokens',
        'What is prompt engineering?',
        'System prompts and user prompts',
        'Python basics for AI',
        'JSON fundamentals',
        'API fundamentals'
      ],
      intermediate: [
        'Python for Generative AI',
        'Working with REST APIs',
        'OpenAI API integration',
        'Prompt engineering techniques',
        'Structured output and JSON responses',
        'LLM parameters',
        'Embeddings',
        'Semantic search',
        'Vector databases',
        'FAISS and Chroma',
        'Introduction to RAG',
        'Document loading and chunking',
        'FastAPI fundamentals',
        'LangChain basics'
      ],
      advanced: [
        'Advanced RAG architecture',
        'Hybrid search',
        'Reranking techniques',
        'Advanced embeddings',
        'LangChain advanced workflows',
        'LlamaIndex',
        'AI agents',
        'Tool calling and function calling',
        'LangGraph',
        'Multi-agent systems',
        'LLM evaluation',
        'Guardrails and AI security',
        'AI application monitoring',
        'Production deployment'
      ],
      projects: [
        'AI chatbot using an LLM API',
        'AI question-answering application',
        'Chat with PDF application',
        'AI resume analyzer',
        'RAG knowledge assistant',
        'AI interview preparation assistant',
        'AI agent with tool calling',
        'Multi-agent research assistant',
        'Full-stack AI learning assistant',
        'Deploy a Generative AI application'
      ]
    }
  },
  {
    id: 'devops',
    name: 'Cloud and DevOps',
    icon: '☁️',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800',
    description: 'Learn Linux, AWS, Docker and deployment.',
    levels: {
      basic: [
        'Introduction to Cloud Computing',
        'Cloud service models',
        'Public, private and hybrid cloud',
        'Linux fundamentals',
        'Linux commands',
        'File and directory management',
        'Networking basics',
        'IP addresses and DNS',
        'Git fundamentals',
        'GitHub basics'
      ],
      intermediate: [
        'AWS fundamentals',
        'AWS IAM',
        'Amazon EC2',
        'Amazon S3',
        'Amazon RDS',
        'Virtual private cloud basics',
        'Docker introduction',
        'Docker images and containers',
        'Dockerfile',
        'Docker Compose',
        'CI/CD fundamentals',
        'GitHub Actions'
      ],
      advanced: [
        'Advanced Docker',
        'Kubernetes fundamentals',
        'Pods and deployments',
        'Services and networking',
        'Jenkins pipelines',
        'Infrastructure as Code',
        'Terraform fundamentals',
        'Cloud monitoring',
        'Logging and alerting',
        'Deployment strategies',
        'Cloud security',
        'Scalable application architecture'
      ],
      projects: [
        'Deploy a static website',
        'Host a React application',
        'Deploy a Spring Boot API',
        'Dockerize a backend application',
        'Build a CI/CD pipeline',
        'Deploy an application on AWS',
        'Create a monitoring dashboard',
        'Deploy an application using Kubernetes'
      ]
    }
  }
]

function LearningRoadmaps() {
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [selectedLevel, setSelectedLevel] = useState('basic')

  const levels = [
    { id: 'basic', label: '🌱 Basic' },
    { id: 'intermediate', label: '📘 Intermediate' },
    { id: 'advanced', label: '🚀 Advanced' },
    { id: 'projects', label: '💻 Projects' }
  ]

  const openCourse = (course) => {
    setSelectedCourse(course)
    setSelectedLevel('basic')
  }

  return (
    <div className="learning-roadmaps">

      {!selectedCourse ? (
        <>
          <h2>🎓 Personalized Learning</h2>
          <p className="roadmap-subtitle">
            Select a course and follow its learning roadmap step by step.
          </p>

          <div className="course-grid">
            {courses.map(course => (
              <div className="roadmap-course-card" key={course.id}>
                <img
                  src={course.image}
                  alt={course.name}
                  className="roadmap-course-image"
                />

                <div className="roadmap-course-content">
                  <h3>{course.icon} {course.name}</h3>
                  <p>{course.description}</p>

                  <button onClick={() => openCourse(course)}>
                    Explore Course →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <button
            className="roadmap-back-button"
            onClick={() => setSelectedCourse(null)}
          >
            ← Back to All Courses
          </button>

          <div className="roadmap-detail-banner">
            <img
              src={selectedCourse.image}
              alt={selectedCourse.name}
            />

            <div>
              <h2>{selectedCourse.icon} {selectedCourse.name}</h2>
              <p>{selectedCourse.description}</p>
              <p>Follow the levels in order to build your skills.</p>
            </div>
          </div>

          <h3 className="roadmap-heading">Choose Your Learning Level</h3>

          <div className="roadmap-level-buttons">
            {levels.map(level => (
              <button
                key={level.id}
                className={
                  selectedLevel === level.id ? 'selected-level' : ''
                }
                onClick={() => setSelectedLevel(level.id)}
              >
                {level.label}
              </button>
            ))}
          </div>

          <div className="roadmap-topic-card">
            <h3>
              {levels.find(level => level.id === selectedLevel)?.label}
              {' '}Learning Topics
            </h3>

            <p>
              {selectedCourse.levels[selectedLevel].length} topics to learn
            </p>

            <ol className="roadmap-topic-list">
              {selectedCourse.levels[selectedLevel].map((topic, index) => (
                <li key={index}>
                  <span>{index + 1}</span>
                  {topic}
                </li>
              ))}
            </ol>

            <a
              className="roadmap-video-link"
              href={
                'https://www.youtube.com/results?search_query=' +
                encodeURIComponent(
                  selectedCourse.name + ' ' + selectedLevel + ' tutorial'
                )
              }
              target="_blank"
              rel="noreferrer"
            >
              ▶ Watch {selectedLevel} Lessons
            </a>
          </div>
        </>
      )}
    </div>
  )
}

export default LearningRoadmaps