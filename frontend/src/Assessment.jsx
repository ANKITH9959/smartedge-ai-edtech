
import { useState } from 'react'
import './Assessment.css'

// Quiz questions
const quizData = {
  Python: [
    {
      question: 'Which keyword is used to define a function in Python?',
      options: ['function', 'def', 'fun', 'define'],
      answer: 'def',
      explanation: 'Python uses the def keyword to define a function.',
    },
    {
      question: 'Which data type stores True or False?',
      options: ['String', 'Integer', 'Boolean', 'List'],
      answer: 'Boolean',
      explanation: 'Boolean values represent True or False.',
    },
    {
      question: 'Which symbol starts a comment in Python?',
      options: ['//', '#', '/*', '--'],
      answer: '#',
      explanation: 'Python single-line comments begin with #.',
    },
  ],

  Java: [
    {
      question: 'Which keyword is used to create a class in Java?',
      options: ['class', 'struct', 'define', 'object'],
      answer: 'class',
      explanation: 'The class keyword declares a class in Java.',
    },
    {
      question: 'Which method is the entry point of a standard Java application?',
      options: ['start()', 'run()', 'main()', 'init()'],
      answer: 'main()',
      explanation: 'The main method is the standard Java application entry point.',
    },
    {
      question: 'Which type stores whole numbers in Java?',
      options: ['String', 'int', 'boolean', 'char'],
      answer: 'int',
      explanation: 'The int type stores integer values.',
    },
  ],

  JavaScript: [
    {
      question: 'Which keyword declares a block-scoped variable that can be reassigned?',
      options: ['const', 'let', 'static', 'define'],
      answer: 'let',
      explanation: 'let declares a block-scoped variable that can be reassigned.',
    },
    {
      question: 'Which method prints a message in the browser console?',
      options: ['console.log()', 'print()', 'echo()', 'writeLine()'],
      answer: 'console.log()',
      explanation: 'console.log() writes output to the browser console.',
    },
    {
      question: 'Which symbol is used for strict equality?',
      options: ['=', '==', '===', '!='],
      answer: '===',
      explanation: '=== compares values without type coercion.',
    },
  ],

  React: [
    {
      question: 'What is React primarily used for?',
      options: [
        'Building user interfaces',
        'Managing databases',
        'Operating systems',
        'Writing SQL queries',
      ],
      answer: 'Building user interfaces',
      explanation: 'React is a JavaScript library for building user interfaces.',
    },
    {
      question: 'Which hook is used to manage state in a function component?',
      options: ['useEffect', 'useState', 'useRef', 'useMemo'],
      answer: 'useState',
      explanation: 'useState lets a function component manage state.',
    },
    {
      question: 'What is used to pass data from a parent component to a child?',
      options: ['Props', 'State only', 'CSS', 'HTML'],
      answer: 'Props',
      explanation: 'Props pass data from parent components to child components.',
    },
  ],
}

// Assessment component
function Assessment() {
  const [subject, setSubject] = useState('Python')
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const questions = quizData[subject]

  // Calculate score
  const score = questions.reduce((total, question, index) => {
    return total + (answers[index] === question.answer ? 1 : 0)
  }, 0)

  const percentage = Math.round((score / questions.length) * 100)

  // Change quiz subject
  function handleSubjectChange(event) {
    setSubject(event.target.value)
    setAnswers({})
    setSubmitted(false)
  }

  // Select an answer
  function handleAnswer(questionIndex, option) {
    if (submitted) return

    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: option,
    }))
  }

  // Submit quiz
  function handleSubmit(event) {
    event.preventDefault()

    if (Object.keys(answers).length !== questions.length) {
      return
    }

    setSubmitted(true)
  }

  // Retake quiz
  function handleRetake() {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <section id="assessments" className="assessment-section">

      <div className="assessment-container">

        <h2>Smart Assessments</h2>

        <p className="assessment-subtitle">
          Test your technical knowledge and improve your skills.
        </p>

        {/* Select Subject */}
        <div className="assessment-selector">

          <label htmlFor="subject">
            Choose Your Quiz:
          </label>

          <select
            id="subject"
            value={subject}
            onChange={handleSubjectChange}
          >
            {Object.keys(quizData).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

        </div>

        {/* Quiz Questions */}
        <form onSubmit={handleSubmit}>

          {questions.map((question, index) => (

            <div
              className="assessment-question"
              key={`${subject}-${index}`}
            >

              <h3>
                Question {index + 1}: {question.question}
              </h3>

              <div className="assessment-options">

                {question.options.map((option) => (

                  <label
                    key={option}
                    className={`assessment-option ${
                      answers[index] === option ? 'selected' : ''
                    } ${
                      submitted && option === question.answer
                        ? 'correct'
                        : ''
                    } ${
                      submitted &&
                      answers[index] === option &&
                      option !== question.answer
                        ? 'incorrect'
                        : ''
                    }`}
                  >

                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={option}
                      checked={answers[index] === option}
                      onChange={() => handleAnswer(index, option)}
                      disabled={submitted}
                    />

                    <span>{option}</span>

                  </label>

                ))}

              </div>

              {/* Answer Explanation */}
              {submitted && (

                <div className="assessment-explanation">

                  <strong>
                    {answers[index] === question.answer
                      ? 'Correct!'
                      : `Correct answer: ${question.answer}`}
                  </strong>

                  <p>{question.explanation}</p>

                </div>

              )}

            </div>

          ))}

          {/* Submit Button */}
          {!submitted ? (

            <button
              type="submit"
              className="assessment-button"
              disabled={
                Object.keys(answers).length !== questions.length
              }
            >
              Submit Assessment
            </button>

          ) : (

            /* Assessment Result */
            <div className="assessment-result">

              <h3>Assessment Completed!</h3>

              <p>
                Your Score: {score} / {questions.length}
              </p>

              <p>
                Percentage: {percentage}%
              </p>

              <h3>
                {percentage >= 70
                  ? 'Great job! Keep learning.'
                  : 'Keep practicing. You can improve!'}
              </h3>

              <button
                type="button"
                className="assessment-button"
                onClick={handleRetake}
              >
                Retake Quiz
              </button>

            </div>

          )}

        </form>

      </div>

    </section>
  )
}

export default Assessment