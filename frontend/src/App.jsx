
import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import Courses from './Courses'
import Assessment from './Assessment'
import LearningRoadmaps from './LearningRoadmaps'

import {
  checkBackendHealth,
  registerStudent,
  verifyOTP,
  resendOTP,
  loginStudent,
  getMyProfile,
  askAI,
  forgotPassword,
  resetPassword,
} from './services/api'

import './App.css'

function App() {
  // OTP states
  const [showOTP, setShowOTP] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpMessage, setOtpMessage] = useState('')
  const [otpLoading, setOtpLoading] = useState(false)
  const [resendOtpLoading, setResendOtpLoading] = useState(false)

  const [activeView, setActiveView] = useState('dashboard')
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

  // Forgot Password states
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetOtp, setResetOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [resetMessage, setResetMessage] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [otpSent, setOtpSent] = useState(false)

  // AI Assistant states
  const [aiQuestion, setAiQuestion] = useState('')
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  // Voice and file upload states
  const [aiFile, setAiFile] = useState(null)
  const [aiFileName, setAiFileName] = useState('')
  const [aiFileMime, setAiFileMime] = useState('')
  const [aiFilePreview, setAiFilePreview] = useState('')
  const [isListening, setIsListening] = useState(false)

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

  // Restore student session
  useEffect(() => {
    const token = localStorage.getItem('access_token')

    if (!token) {
      setAuthChecking(false)
      return
    }

    getMyProfile()
      .then((studentProfile) => {
        setProfile(studentProfile)
        setActiveView('dashboard')
      })
      .catch(() => {
        localStorage.removeItem('access_token')
        setProfile(null)
      })
      .finally(() => {
        setAuthChecking(false)
      })
  }, [])

  // Navigation
  function openView(view) {
    setActiveView(view)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  function handleNavigation(event, sectionId) {
    event.preventDefault()

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  // Student Registration
  async function handleRegister(event) {
    event.preventDefault()

    setMessage('')
    setOtpMessage('')
    setLoading(true)

    try {
      const studentEmail = email.trim()

      await registerStudent({
        full_name: fullName.trim(),
        email: studentEmail,
        password,
      })

      setRegisteredEmail(studentEmail)
      setLoginEmail(studentEmail)
      setShowOTP(true)
      setOtp('')
      setOtpMessage('')

      setMessage(
        'Registration successful! Please verify your email using the OTP.'
      )

      setFullName('')
      setEmail('')
      setPassword('')

      setTimeout(() => {
        document.getElementById('verify-otp')?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      }, 100)

    } catch (error) {
      setMessage(error.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Verify Registration OTP
  async function handleVerifyOTP() {
    if (otp.length !== 6) {
      setOtpMessage('Please enter a valid 6-digit OTP.')
      return
    }

    setOtpLoading(true)
    setOtpMessage('')

    try {
      const result = await verifyOTP(registeredEmail, otp)

      setOtpMessage(
        result.message || 'Email verified successfully!'
      )

      setShowOTP(false)
      setOtp('')

      alert('Email verified successfully! You can now login.')

      setTimeout(() => {
        document.getElementById('login')?.scrollIntoView({
          behavior: 'smooth',
        })
      }, 100)

    } catch (error) {
      setOtpMessage(error.message || 'Invalid OTP. Please try again.')
    } finally {
      setOtpLoading(false)
    }
  }

  // Resend Registration OTP
  async function handleResendOTP() {
    setResendOtpLoading(true)
    setOtpMessage('')

    try {
      const result = await resendOTP(registeredEmail)
      setOtp('')
      setOtpMessage(result.message || 'A new OTP was sent to your email.')
    } catch (error) {
      setOtpMessage(error.message || 'Unable to resend OTP. Please try again.')
    } finally {
      setResendOtpLoading(false)
    }
  }

  // Login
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
      setActiveView('dashboard')
      setLoginPassword('')
      setLoginMessage('Login successful! Welcome to SmartEdge AI.')

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })

    } catch (error) {
      localStorage.removeItem('access_token')
      setProfile(null)

      setLoginMessage(
        error.message || 'Login failed. Please check your details.'
      )
    } finally {
      setLoginLoading(false)
    }
  }

  // Send Forgot Password OTP
  async function handleForgotPassword(event) {
    event.preventDefault()

    setResetLoading(true)
    setResetMessage('')

    try {
      await forgotPassword(resetEmail.trim())

      setOtpSent(true)
      setResetMessage(
        'If your account is registered and verified, an OTP will be sent. Check your inbox and spam folder.'
      )

    } catch (error) {
      setResetMessage(error.message || 'Unable to request password reset.')
    } finally {
      setResetLoading(false)
    }
  }

  // Reset Password
  async function handleResetPassword(event) {
    event.preventDefault()

    if (resetOtp.length !== 6) {
      setResetMessage('Please enter a valid 6-digit OTP.')
      return
    }

    if (newPassword.length < 8) {
      setResetMessage('Password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmNewPassword) {
      setResetMessage('Passwords do not match.')
      return
    }

    setResetLoading(true)
    setResetMessage('')

    try {
      await resetPassword(
        resetEmail.trim(),
        resetOtp.trim(),
        newPassword
      )

      setShowForgotPassword(false)
      setOtpSent(false)

      setLoginEmail(resetEmail.trim())
      setLoginPassword('')

      setLoginMessage(
        'Password reset successful. Please log in with your new password.'
      )

      setResetEmail('')
      setResetOtp('')
      setNewPassword('')
      setConfirmNewPassword('')

      setTimeout(() => {
        document.getElementById('login')?.scrollIntoView({
          behavior: 'smooth',
        })
      }, 100)

    } catch (error) {
      setResetMessage(error.message || 'Password reset failed.')
    } finally {
      setResetLoading(false)
    }
  }

  // Close Forgot Password
  function closeForgotPassword() {
    setShowForgotPassword(false)
    setOtpSent(false)
    setResetEmail('')
    setResetOtp('')
    setNewPassword('')
    setConfirmNewPassword('')
    setResetMessage('')
  }

  // Voice Input
  function handleVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setAiError('Voice input is not supported. Please use Google Chrome.')
      return
    }

    const recognition = new SpeechRecognition()

    recognition.lang = 'en-IN'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onstart = () => {
      setIsListening(true)
      setAiError('')
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript

      setAiQuestion((previous) =>
        `${previous} ${transcript}`.trim()
      )
    }

    recognition.onerror = () => {
      setAiError('Voice recognition failed. Please try again.')
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    try {
      recognition.start()
    } catch {
      setIsListening(false)
      setAiError('Unable to start voice input. Please try again.')
    }
  }

  // Supported file formats
  const allowedExtensions = [
    'jpg',
    'jpeg',
    'png',
    'webp',
    'pdf',
    'docx',
    'pptx',
    'xlsx',
    'txt',
    'csv',
  ]

  // File Upload
  function handleFileUpload(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setAiError('')
    setAiAnswer('')

    const extension = file.name
      .substring(file.name.lastIndexOf('.') + 1)
      .toLowerCase()

    if (!allowedExtensions.includes(extension)) {
      setAiError(
        'Unsupported file. Upload JPG, PNG, WEBP, PDF, DOCX, PPTX, XLSX, TXT or CSV.'
      )
      event.target.value = ''
      return
    }

    if (file.size === 0) {
      setAiError('The selected file is empty.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setAiError('File size must not exceed 10 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      const dataUrl = reader.result

      if (typeof dataUrl !== 'string') {
        setAiError('Unable to read the selected file.')
        return
      }

      const base64Data = dataUrl.split(',')[1]

      if (!base64Data) {
        setAiError('Unable to process the selected file.')
        return
      }

      setAiFile(base64Data)
      setAiFileName(file.name)
      setAiFileMime(file.type || 'application/octet-stream')

      if (file.type.startsWith('image/')) {
        setAiFilePreview(dataUrl)
      } else {
        setAiFilePreview('')
      }

      setAiError('')
    }

    reader.onerror = () => {
      setAiError('Unable to read the selected file.')
    }

    reader.readAsDataURL(file)

    event.target.value = ''
  }

  // Remove Uploaded File
  function removeAIFile() {
    setAiFile(null)
    setAiFileName('')
    setAiFileMime('')
    setAiFilePreview('')
  }

  // AI Learning Assistant
  async function handleAskAI(event) {
    event.preventDefault()

    const question = aiQuestion.trim()

    if (!question && !aiFile) {
      setAiError('Please enter a question or upload a file.')
      return
    }

    setAiLoading(true)
    setAiAnswer('')
    setAiError('')

    try {
      const result = await askAI(
        question,
        'General Learning',
        aiFile,
        aiFileMime
      )

      if (!result?.answer) {
        throw new Error('AI returned an empty response. Please try again.')
      }

      setAiAnswer(result.answer)
      setAiQuestion('')
      removeAIFile()

    } catch (error) {
      setAiError(error.message || 'Unable to get AI response.')
    } finally {
      setAiLoading(false)
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('access_token')

    setProfile(null)
    setActiveView('dashboard')
    setLoginMessage('You have been logged out successfully.')
    setLoginPassword('')
    setAiQuestion('')
    setAiAnswer('')
    setAiError('')
    removeAIFile()

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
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
          {profile ? (
            <>
              <button type="button" onClick={() => openView('dashboard')}>
                Dashboard
              </button>

              <button type="button" onClick={() => openView('courses')}>
                Courses
              </button>

              <button type="button" onClick={() => openView('assessments')}>
                Assessments
              </button>

              <button type="button" onClick={() => openView('ai')}>
                AI Assistant
              </button>

              <button type="button" onClick={() => openView('recommendations')}>
                Personalized Learning
              </button>

              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="#home" onClick={(e) => handleNavigation(e, 'home')}>
                Home
              </a>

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
        {!profile && (
          <>
            <section id="home" className="hero">
              <h1>Welcome to SmartEdge AI EdTech</h1>

              <p>
                Learn smarter with Artificial Intelligence.
                Get personalized learning, AI assistance and smart assessments.
              </p>

              <a
                href="#register"
                className="hero-button"
                onClick={(e) => handleNavigation(e, 'register')}
              >
                Get Started
              </a>
            </section>

            {/* Public Features */}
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

            {/* Registration */}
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
              </form>
            </section>

            {/* Registration OTP Verification */}
            {showOTP && (
              <section id="verify-otp" className="courses">
                <h2>Verify Your Email</h2>

                <div className="card auth-form">
                  <p>
                    Enter the 6-digit OTP sent to <strong>{registeredEmail}</strong>
                  </p>

                  <label htmlFor="otp-input">Email OTP</label>

                  <input
                    id="otp-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    maxLength={6}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, ''))
                    }
                  />

                  <button
                    type="button"
                    onClick={handleVerifyOTP}
                    disabled={otpLoading || resendOtpLoading || otp.length !== 6}
                  >
                    {otpLoading ? 'Verifying...' : 'Verify OTP'}
                  </button>

                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={otpLoading || resendOtpLoading}
                  >
                    {resendOtpLoading ? 'Sending...' : 'Resend OTP'}
                  </button>

                  {otpMessage && (
                    <p className="form-message">{otpMessage}</p>
                  )}
                </div>
              </section>
            )}

            {/* Login */}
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

                {/* Forgot Password Link */}
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(loginEmail.trim())
                    setResetMessage('')
                    setOtpSent(false)
                    setShowForgotPassword(true)

                    setTimeout(() => {
                      document.getElementById('forgot-password')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      })
                    }, 100)
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    padding: '8px 0',
                    alignSelf: 'flex-start',
                  }}
                >
                  Forgot Password?
                </button>

                <button type="submit" disabled={loginLoading}>
                  {loginLoading ? 'Logging in...' : 'Login'}
                </button>

                {loginMessage && (
                  <p className="form-message">{loginMessage}</p>
                )}
              </form>
            </section>

            {/* Forgot Password Form */}
            {showForgotPassword && (
              <section id="forgot-password" className="courses">
                <h2>Reset Your Password</h2>

                <form
                  onSubmit={
                    otpSent
                      ? handleResetPassword
                      : handleForgotPassword
                  }
                  className="card auth-form"
                >
                  <p>
                    {otpSent
                      ? 'Enter the OTP sent to your registered email and choose a new password.'
                      : 'Enter your registered email address to receive a password reset OTP.'}
                  </p>

                  <label htmlFor="reset-email">Registered Email</label>

                  <input
                    id="reset-email"
                    type="email"
                    placeholder="Enter your registered email"
                    value={resetEmail}
                    onChange={(event) => setResetEmail(event.target.value)}
                    required
                    disabled={otpSent}
                  />

                  {!otpSent ? (
                    <button type="submit" disabled={resetLoading}>
                      {resetLoading ? 'Sending OTP...' : 'Send Reset OTP'}
                    </button>
                  ) : (
                    <>
                      <label htmlFor="reset-otp">6-Digit OTP</label>

                      <input
                        id="reset-otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        value={resetOtp}
                        onChange={(event) =>
                          setResetOtp(event.target.value.replace(/\D/g, ''))
                        }
                        required
                      />

                      <label htmlFor="new-password">New Password</label>

                      <input
                        id="new-password"
                        type="password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        minLength={8}
                        required
                      />

                      <label htmlFor="confirm-new-password">
                        Confirm New Password
                      </label>

                      <input
                        id="confirm-new-password"
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmNewPassword}
                        onChange={(event) =>
                          setConfirmNewPassword(event.target.value)
                        }
                        minLength={8}
                        required
                      />

                      <button type="submit" disabled={resetLoading}>
                        {resetLoading ? 'Resetting Password...' : 'Reset Password'}
                      </button>
                    </>
                  )}

                  {resetMessage && (
                    <p className="form-message">{resetMessage}</p>
                  )}

                  <button
                    type="button"
                    onClick={closeForgotPassword}
                    disabled={resetLoading}
                  >
                    Back to Login
                  </button>
                </form>
              </section>
            )}
          </>
        )}

        {/* Student Dashboard */}
        {profile && (
          <section id="dashboard" className="dashboard-section">

            {activeView === 'dashboard' && (
              <>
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
                      <button type="button" onClick={() => openView('courses')}>
                        Explore Courses
                      </button>
                    </div>

                    <div className="dashboard-item">
                      <div className="dashboard-icon">📊</div>
                      <h3>Learning Progress</h3>
                      <p>Monitor your learning activities and progress.</p>
                      <button type="button" onClick={() => openView('progress')}>
                        View Progress
                      </button>
                    </div>

                    <div className="dashboard-item">
                      <div className="dashboard-icon">🤖</div>
                      <h3>AI Learning Assistant</h3>
                      <p>Ask questions and get AI-powered answers.</p>
                      <button type="button" onClick={() => openView('ai')}>
                        Ask AI
                      </button>
                    </div>

                    <div className="dashboard-item">
                      <div className="dashboard-icon">📝</div>
                      <h3>Smart Assessments</h3>
                      <p>Take quizzes and test your technical knowledge.</p>
                      <button type="button" onClick={() => openView('assessments')}>
                        Start Quiz
                      </button>
                    </div>

                    <div className="dashboard-item">
                      <div className="dashboard-icon">🎯</div>
                      <h3>Personalized Learning</h3>
                      <p>Discover learning recommendations based on your needs.</p>
                      <button type="button" onClick={() => openView('recommendations')}>
                        View Recommendations
                      </button>
                    </div>

                    <div className="dashboard-item">
                      <div className="dashboard-icon">👤</div>
                      <h3>My Profile</h3>
                      <p>View your registered student information.</p>
                      <button type="button" onClick={() => openView('profile')}>
                        View Profile
                      </button>
                    </div>

                  </div>
                </div>
              </>
            )}

            {activeView !== 'dashboard' && (
              <button
                type="button"
                className="hero-button"
                onClick={() => openView('dashboard')}
              >
                ← Back to Dashboard
              </button>
            )}

            {activeView === 'courses' && <Courses />}

            {activeView === 'assessments' && <Assessment />}

            {/* AI Assistant */}
            {activeView === 'ai' && (
              <section id="ai-assistant" className="courses">
                <h2>AI Learning Assistant</h2>

                <form onSubmit={handleAskAI} className="card auth-form">

                  <label htmlFor="ai-question">
                    Ask your learning question
                  </label>

                  <textarea
                    id="ai-question"
                    placeholder="Example: Explain this PDF or solve this question..."
                    value={aiQuestion}
                    onChange={(event) => setAiQuestion(event.target.value)}
                    rows={4}
                    maxLength={4000}
                  />

                  <div className="ai-input-options">

                    <button
                      type="button"
                      onClick={handleVoiceInput}
                      disabled={aiLoading || isListening}
                    >
                      🎤 {isListening ? 'Listening...' : 'Voice Input'}
                    </button>

                    <label className="image-upload-button">
                      📎 Upload File

                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,.pptx,.xlsx,.txt,.csv"
                        onChange={handleFileUpload}
                        hidden
                        disabled={aiLoading}
                      />
                    </label>

                  </div>

                  <p className="form-message">
                    Supported: JPG, PNG, WEBP, PDF, DOCX, PPTX, XLSX, TXT, CSV.
                    Maximum size: 10 MB.
                  </p>

                  {aiFile && (
                    <div className="ai-image-preview">

                      {aiFilePreview && (
                        <img
                          src={aiFilePreview}
                          alt="Uploaded image preview"
                          style={{
                            maxWidth: '220px',
                            maxHeight: '220px',
                            borderRadius: '10px',
                            objectFit: 'contain',
                          }}
                        />
                      )}

                      <p>
                        📄 Selected file: <strong>{aiFileName}</strong>
                      </p>

                      <button type="button" onClick={removeAIFile}>
                        ✕ Remove File
                      </button>

                    </div>
                  )}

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

                  {aiError && (
                    <p className="form-message">{aiError}</p>
                  )}

                </form>
              </section>
            )}

            {/* My Profile */}
            {activeView === 'profile' && (
              <section className="student-profile">
                <h2>My Profile</h2>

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
              </section>
            )}

            {/* Learning Progress */}
            {activeView === 'progress' && (
              <section className="student-profile">
                <h2>📊 Learning Progress</h2>

                <div className="progress-card">
                  <h3>Overall Learning Progress</h3>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: '0%' }}
                    />
                  </div>

                  <p>0% Completed</p>
                </div>

                <div className="progress-card">
                  <h3>📚 Courses</h3>
                  <p>Completed Courses: 0</p>
                  <p>Total Courses: 8</p>
                </div>

                <div className="progress-card">
                  <h3>📝 Assessments</h3>
                  <p>Completed Assessments: 0</p>
                  <p>Total Assessments: To be determined</p>
                </div>

                <p>
                  Start learning and completing assessments to track your progress.
                </p>
              </section>
            )}

            {activeView === 'recommendations' && (
              <LearningRoadmaps />
            )}

          </section>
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
