import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import Courses from './Courses'
import Assessment from './Assessment'

import {
  checkBackendHealth,
  registerStudent,
  loginStudent,
  getMyProfile,
  askAI,
} from './services/api'

import './App.css'

function App() {
  const [backendStatus, setBackendStatus] = useState('Checking...')
  const [authChecking, setAuthChecking] = useState(true)

  // Registration states
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  // Login states
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginMessage, setLoginMessage] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [profile, setProfile] = useState(null)

  // AI Assistant states
  const [aiQuestion, setAiQuestion] = useState('')
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  // Check backend health
  useEffect(() => {
    checkBackendHealth()
      .then((data) => {
        setBackendStatus(data?.status || 'Healthy')
      })
      .catch(() => {
        setBackendStatus('Disconnected')
      })
  }, [])

  // Restore the student's session after a page refresh
  useEffect(() => {
    const token = localStorage.getItem('access_token')

    if (!token) {
      setAuthChecking(false)
      return
    }

    getMyProfile()
      .then((studentProfile) => {
        setProfile(studentProfile)
      })
      .catch(() => {
        localStorage.removeItem('access_token')
        setProfile(null)
      })
      .finally(() => {
        setAuthChecking(false)
      })
  }, [])

  // Smooth navigation
  function scrollToSection(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function handleNavigation(event, sectionId) {
    event.preventDefault()
    scrollToSection(sectionId)
  }

  // Student Registration
  async function handleRegister(event) {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      await registerStudent({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      })

      setMessage('Registration successful! Please log in.')
      setLoginEmail(email.trim())
      setFullName('')
      setEmail('')
      setPassword('')

      // Move the student to the login form
      setTimeout(() => {
        scrollToSection('login')
      }, 100)
    } catch (error) {
      setMessage(error.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Student Login
  async function handleLogin(event) {
    event.preventDefault()
    setLoginMessage('')
    setLoginLoading(true)

    try {
      const result = await loginStudent({
        email: loginEmail.trim(),
        password: loginPassword,
      })

      const token =
        typeof result === 'string'
          ? result
          : result?.access_token

      if (!token) {
        throw new Error('Login response does not contain an access token.')
      }

      localStorage.setItem('access_token', token)

      const studentProfile = await getMyProfile()
      setProfile(studentProfile)
      setLoginPassword('')
      setLoginMessage('Login successful! Welcome to SmartEdge AI.')

      // Show the dashboard after successful login
      setTimeout(() => {
        scrollToSection('dashboard')
      }, 100)
    } catch (error) {
      localStorage.removeItem('access_token')
      setProfile(null)
      setLoginMessage(error.message || 'Login failed. Please check your details.')
    } finally {
      setLoginLoading(false)
    }
  }

  // AI Learning Assistant
  async function handleAskAI(event) {
    event.preventDefault()

    const question = aiQuestion.trim()

    if (!question) {
      setAiError('Please enter your question.')
      return
    }

    setAiLoading(true)
    setAiAnswer('')
    setAiError('')

    try {
      const result = await askAI(question, 'General Learning')

      if (!result?.answer) {
        throw new Error('AI returned an empty response. Please try again.')
      }

      setAiAnswer(result.answer)
      setAiQuestion('')
    } catch (error) {
      setAiError(error.message || 'Unable to get AI response.')
    } finally {
      setAiLoading(false)
    }
  }

  // Student Logout
  function handleLogout() {
    localStorage.removeItem('access_token')
    setProfile(null)
    setLoginMessage('You have been logged out successfully.')
    setLoginPassword('')
    setAiQuestion('')
    setAiAnswer('')
    setAiError('')

    setTimeout(() => {
      scrollToSection('home')
    }, 100)
  }

  // Format AI Markdown
  function formatAIAnswer(answer) {
    return answer.replace(/\\([*_`~])/g, '$1')
  }

  if (authChecking) {
    return (
      <div className="app">
        <main className="courses">
          <h2>SmartEdge AI</h2>
          <p>Checking your login session...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      {/* Navigation */}
      <header className="navbar">
        <h2>SmartEdge AI</h2>

        <nav>
          <a href="#home" onClick={(e) => handleNavigation(e, 'home')}>
            Home
          </a>

          {profile ? (
            <>
              <a href="#courses" onClick={(e) => handleNavigation(e, 'courses')}>
                Courses
              </a>

              <a
                href="#assessments"
                onClick={(e) => handleNavigation(e, 'assessments')}
              >
                Assessments
              </a>

              <a
                href="#ai-assistant"
                onClick={(e) => handleNavigation(e, 'ai-assistant')}
              >
                AI Assistant
              </a>

              <a
                href="#dashboard"
                onClick={(e) => handleNavigation(e, 'dashboard')}
              >
                Dashboard
              </a>

              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="#register" onClick={(e) => handleNavigation(e, 'register')}>
                Register
              </a>

              <a href="#login" onClick={(e) => handleNavigation(e, 'login')}>
                Login
              </a>
            </>
          )}
        </nav>
      </header>

      <main>
        {/* Public Home */}
        <section id="home" className="hero">
          <h1>Welcome to SmartEdge AI EdTech</h1>

          <p>
            Learn smarter with Artificial Intelligence.
            Get personalized learning, AI assistance and smart assessments.
          </p>

          {!profile ? (
            <a
              href="#register"
              className="hero-button"
              onClick={(e) => handleNavigation(e, 'register')}
            >
              Get Started
            </a>
          ) : (
            <a
              href="#dashboard"
              className="hero-button"
              onClick={(e) => handleNavigation(e, 'dashboard')}
            >
              Go to Dashboard
            </a>
          )}
        </section>

        {/* Public Features Overview */}
        <section id="features" className="courses">
          <h2>Our Features</h2>

          <div className="cards">
            <div className="card">
              <h3>AI Learning Assistant</h3>
              <p>Get instant answers to your learning questions.</p>
            </div>

            <div className="card">
              <h3>Smart Assessments</h3>
              <p>Practice quizzes and evaluate your progress.</p>
            </div>

            <div className="card">
              <h3>Personalized Learning</h3>
              <p>Get recommendations based on your learning needs.</p>
            </div>
          </div>
        </section>

        {/* Registration and Login are visible only when logged out */}
        {!profile && (
          <>
            {/* Student Registration */}
            <section id="register" className="courses">
              <h2>Student Registration</h2>

              <form onSubmit={handleRegister} className="card auth-form">
                <label htmlFor="full-name">Full Name</label>
                <input
                  id="full-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />

                <label htmlFor="register-email">Email</label>
                <input
                  id="register-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />

                <label htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  placeholder="Create your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? 'Registering...' : 'Register'}
                </button>

                {message && <p className="form-message">{message}</p>}

                <p>
                  Already registered?{' '}
                  <a
                    href="#login"
                    onClick={(e) => handleNavigation(e, 'login')}
                  >
                    Login here
                  </a>
                </p>
              </form>
            </section>

            {/* Student Login */}
            <section id="login" className="courses">
              <h2>Student Login</h2>

              <form onSubmit={handleLogin} className="card auth-form">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                  required
                />

                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  required
                />

                <button type="submit" disabled={loginLoading}>
                  {loginLoading ? 'Logging in...' : 'Login'}
                </button>

                {loginMessage && (
                  <p className="form-message">{loginMessage}</p>
                )}

                <p>
                  New student?{' '}
                  <a
                    href="#register"
                    onClick={(e) => handleNavigation(e, 'register')}
                  >
                    Register here
                  </a>
                </p>
              </form>
            </section>
          </>
        )}

        {/* Protected student learning area */}
        {profile && (
          <>
            {/* Courses component should contain an element with id="courses" */}
            <Courses />

            {/* Assessment component should contain an element with id="assessments" */}
            <Assessment />

            {/* AI Learning Assistant */}
            <section id="ai-assistant" className="courses">
              <h2>AI Learning Assistant</h2>

              <form onSubmit={handleAskAI} className="card auth-form">
                <label htmlFor="ai-question">
                  Ask your learning question
                </label>

                <textarea
                  id="ai-question"
                  placeholder="Example: Explain Python in simple words"
                  value={aiQuestion}
                  onChange={(event) => setAiQuestion(event.target.value)}
                  rows={4}
                  maxLength={4000}
                  required
                />

                <button type="submit" disabled={aiLoading}>
                  {aiLoading ? 'Thinking...' : 'Ask AI'}
                </button>

                {aiLoading && (
                  <p className="form-message">
                    SmartEdge AI is preparing your answer...
                  </p>
                )}

                {aiAnswer && (
                  <div className="form-message">
                    <h3>AI Answer</h3>
                    <div className="markdown-answer">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {formatAIAnswer(aiAnswer)}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}

                {aiError && <p className="form-message">{aiError}</p>}
              </form>
            </section>

            {/* Student Dashboard */}
            <section id="dashboard" className="dashboard-section">
              <h2>Student Dashboard</h2>

              <div className="dashboard-container">
                <div className="dashboard-welcome">
                  <h2>
                    Welcome, {profile.full_name || profile.name || 'Student'}!
                  </h2>
                  <p>
                    Welcome to your SmartEdge AI personalized learning platform.
                  </p>
                </div>

                <div className="dashboard-grid">
                  <div className="dashboard-item">
                    <div className="dashboard-icon">📚</div>
                    <h3>My Courses</h3>
                    <p>Access your learning materials and courses.</p>
                    <a
                      href="#courses"
                      onClick={(e) => handleNavigation(e, 'courses')}
                    >
                      Explore Courses
                    </a>
                  </div>

                  <div className="dashboard-item">
                    <div className="dashboard-icon">📊</div>
                    <h3>Learning Progress</h3>
                    <p>Monitor your learning activities and progress.</p>
                  </div>

                  <div className="dashboard-item">
                    <div className="dashboard-icon">🤖</div>
                    <h3>AI Learning Assistant</h3>
                    <p>Ask questions and get AI-powered answers.</p>
                    <a
                      href="#ai-assistant"
                      onClick={(e) => handleNavigation(e, 'ai-assistant')}
                    >
                      Ask AI
                    </a>
                  </div>

                  <div className="dashboard-item">
                    <div className="dashboard-icon">📝</div>
                    <h3>Smart Assessments</h3>
                    <p>Take quizzes and test your technical knowledge.</p>
                    <a
                      href="#assessments"
                      onClick={(e) => handleNavigation(e, 'assessments')}
                    >
                      Start Quiz
                    </a>
                  </div>

                  <div className="dashboard-item">
                    <div className="dashboard-icon">🎯</div>
                    <h3>Personalized Learning</h3>
                    <p>Discover learning recommendations based on your needs.</p>
                  </div>

                  <div className="dashboard-item">
                    <div className="dashboard-icon">👤</div>
                    <h3>My Profile</h3>
                    <p>View your registered student information.</p>
                  </div>
                </div>

                <div className="student-profile">
                  <h3>Student Profile</h3>
                  <p>
                    <strong>Name:</strong>{' '}
                    {profile.full_name || profile.name || 'Student'}
                  </p>
                  <p>
                    <strong>Student ID:</strong>{' '}
                    {profile.id || profile.student_id || 'Not available'}
                  </p>
                  <p>
                    <strong>Email:</strong> {profile.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="logout-button"
                >
                  Logout
                </button>
              </div>
            </section>
          </>
        )}

        {/* Backend Status */}
        <section className="backend-status">
          <h3>Backend Connection</h3>
          <p>
            Status:{' '}
            <span
              className={
                backendStatus.toLowerCase() === 'healthy'
                  ? 'status-online'
                  : 'status-offline'
              }
            >
              {backendStatus}
            </span>
          </p>
        </section>
      </main>

      <footer>
        <p>© 2026 SmartEdge AI EdTech Platform</p>
      </footer>
    </div>
  )
}

export default App
