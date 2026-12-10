import { useEffect, useState } from 'react'
import './components/sections.css'
import Background3D from './components/Background3D.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import { About, Skills, Experience, Projects, Education, Contact, Footer } from './components/Sections.jsx'
import { CodeDialog, UpdateBoard } from './components/Admin.jsx'

// All site content lives in this one file. It can be edited by hand, or through the hidden update board.
import defaultContent from './data/content.json'

// After saving from the update board, the live site needs about a minute to redeploy.
// Meanwhile, the saved version is kept in this browser so the page shows it right away.
const PENDING_KEY = 'portfolio-pending-content'
const PENDING_MAX_AGE = 15 * 60 * 1000

function loadInitialContent() {
  try {
    const saved = JSON.parse(localStorage.getItem(PENDING_KEY))
    if (
      saved &&
      Date.now() - saved.savedAt < PENDING_MAX_AGE &&
      JSON.stringify(saved.content) !== JSON.stringify(defaultContent)
    ) {
      return saved.content
    }
    localStorage.removeItem(PENDING_KEY)
  } catch {
    /* storage unavailable */
  }
  return defaultContent
}

export default function App() {
  const [content, setContent] = useState(loadInitialContent)
  const [admin, setAdmin] = useState(null) // null | 'code' | 'board'
  const [session, setSession] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 6000)
    return () => clearTimeout(id)
  }, [toast])

  const { profile, skills, experience, projects, education } = content
  const hasProjects = projects.length > 0

  const links = [
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    ...(hasProjects ? [{ id: 'projects', label: 'Projects' }] : []),
    { id: 'experience', label: 'Experience' },
    { id: 'contact', label: 'Contact' },
  ]

  const onSaved = (next) => {
    setContent(next)
    try {
      localStorage.setItem(PENDING_KEY, JSON.stringify({ content: next, savedAt: Date.now() }))
    } catch {
      /* storage unavailable */
    }
    setAdmin(null)
    setSession(null)
    setToast('Saved. Your live site will show the changes to everyone in about a minute.')
  }

  return (
    <>
      <Background3D />
      <Nav links={links} profile={profile} />
      <main>
        <Hero profile={profile} />
        <About profile={profile} />
        <Skills skills={skills} />
        {hasProjects && <Projects projects={projects} />}
        <Experience experience={experience} />
        <Education education={education} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} onSecret={() => setAdmin('code')} />

      {admin === 'code' && (
        <CodeDialog
          onClose={() => setAdmin(null)}
          onSuccess={(s) => {
            setSession(s)
            setAdmin('board')
          }}
        />
      )}
      {admin === 'board' && (
        <UpdateBoard
          content={content}
          session={session}
          onSaved={onSaved}
          onClose={() => {
            setAdmin(null)
            setSession(null)
          }}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  )
}
