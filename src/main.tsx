import { StrictMode, useEffect, useState, FormEvent, PointerEvent } from 'react'
import { createRoot } from 'react-dom/client'
import d from './data.json'
import Scene from './Scene'
import './styles.css'

const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.transform = `perspective(900px) translateY(-6px) rotateY(${((e.clientX - r.left) / r.width - .5) * 6}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 6}deg)`
}
const flat = (e: PointerEvent<HTMLElement>) => (e.currentTarget.style.transform = '')

const nav = ['projects', 'about', 'skills', 'experience', 'education', 'github', 'contact']
const label = (n: string) => n === 'github' ? 'GitHub' : n[0].toUpperCase() + n.slice(1)
const user = d.github.split('/').filter(Boolean).pop()
const GitIcon = () => <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.5 15.6c.4.1.5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.600-.9-3.6-4 0-.9.3-1.600.8-2.100-.1-.2-.4-1 .1-2.100 0 0 .7-.2 2.200.8a7.500 7.500 0 0 1 4 0c1.500-1 2.200-.8 2.200-.8.4 1.100.2 1.900.1 2.100.5.6.8 1.300.8 2.100 0 3.100-1.900 3.700-3.600 3.900.3.3.5.7.5 1.500v2.200c0 .2.1.5.6.4A8 8 0 0 0 8 0Z" /></svg>
const Out = ({ href, children, cls = 'btn' }: { href: string, children: React.ReactNode, cls?: string }) => <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
type Repo = { id: number, name: string, description: string | null, language: string | null, html_url: string, fork: boolean }

function Project({ p, featured }: { p: typeof d.projects[number], featured: boolean }) {
  return <div className={featured ? 'reveal wide' : 'reveal'}><article className={featured ? 'card featured' : 'card'} onPointerMove={tilt} onPointerLeave={flat}>
    {featured ? <figure><div className="laptop" aria-hidden="true"><div><i /><i /><i /></div></div><figcaption>Illustration, not an app screenshot</figcaption></figure>
      : <div className="shot"><img src={p.img} alt="" width="640" height="360" /></div>}
    <div className="body">
      {featured && <p className="badge">Featured full-stack project</p>}
      <h3>{p.title}</h3>{p.role && <small>{p.role}</small>}<p>{p.desc}</p>
      <ul className="chips">{p.tech.map(t => <li key={t}>{t}</li>)}</ul>
      {p.points.length > 0 && <details><summary>Project details</summary><ul>{p.points.map(x => <li key={x}>{x}</li>)}</ul></details>}
      <div className="row">
        {p.repo && <Out href={p.repo}><GitIcon />View GitHub Repository</Out>}
        {p.demo && <Out href={p.demo} cls="btn main">Live Demo</Out>}
      </div>
    </div>
  </article></div>
}

function App() {
  const [open, setOpen] = useState(false)
  const [cat, setCat] = useState('All')
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('theme') || 'dark' } catch { return 'dark' } })
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [active, setActive] = useState('')
  const [note, setNote] = useState('Loading repositories…')
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('theme', theme) } catch { } }, [theme])
  useEffect(() => {
    fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=12`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((all: Repo[]) => { const own = all.filter(r => !r.fork).slice(0, 6); setRepos(own); setNote(own.length ? '' : 'No public repositories yet.') })
      .catch(() => setNote('Repositories could not be loaded right now.'))
  }, [])
  useEffect(() => {
    const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')))
    document.querySelectorAll('.reveal').forEach(n => o.observe(n))
    return () => o.disconnect()
  }, [])
  useEffect(() => {
    const spy = () => {
      const s = document.documentElement
      s.style.setProperty('--p', String(scrollY / Math.max(1, s.scrollHeight - innerHeight)))
      s.classList.toggle('scrolled', scrollY > 20)
      setActive(nav.filter(n => document.getElementById(n)!.getBoundingClientRect().top < innerHeight / 2).pop() ?? '')
    }
    spy(); addEventListener('scroll', spy, { passive: true })
    return () => removeEventListener('scroll', spy)
  }, [])
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    location.href = `mailto:${d.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + f.get('name'))}&body=${encodeURIComponent(f.get('message') + '\n\nReply to: ' + f.get('email'))}`
  }
  const Resume = ({ text, cls }: { text: string, cls: string }) => <a className={cls} href={d.resume} download={d.resume}>{text}</a>
  return <>
    <div className="loader" aria-hidden="true">RK</div><div className="progress" aria-hidden="true" /><div className="orbs" aria-hidden="true"><i /><i /><i /></div><Scene />
    <header>
      <a className="logo" href="#top">{d.name}</a>
      <nav className={open ? 'open' : ''}>{nav.map(n => <a key={n} className={n === active ? 'on' : ''} href={'#' + n} onClick={() => setOpen(false)}>{label(n)}</a>)}<a href={d.resume} download={d.resume}>Download Resume</a></nav>
      <div className="tools">
        <Out href={d.github} cls="icon"><GitIcon /><span className="sr">GitHub profile</span></Out>
        <button className="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀' : '☾'}<span className="sr">Switch theme</span></button>
        <Resume text="Download Resume" cls="btn main navcv" />
        <button className="btn menu" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      </div>
    </header>
    <main id="top">
      <section className="hero">
        <div className="intro">
          <h1>{d.name}</h1>
          <p className="role">Software Developer | Full Stack Developer</p>
          <p>{d.intro}</p>
          <div className="row"><a className="btn main" href="#projects">View Projects</a><Resume text="Download Resume" cls="btn" /></div>
          <div className="row"><Out href={d.github} cls="link">GitHub</Out><Out href={d.linkedin} cls="link">LinkedIn</Out></div>
        </div>
        <pre className="code" aria-hidden="true">{`const developer = {
  name: 'Rohini',
  frontend: ['React.js'],
  backend: ['Node.js',
            'Express.js'],
  database: 'PostgreSQL',
  featured: 'Kinara'
}`}</pre>
      </section>
      <section id="projects" className="reveal"><h2>Featured projects</h2><div className="grid">{d.projects.map((p, i) => <Project key={p.title} p={p} featured={i === 0} />)}</div></section>
      <section id="about" className="about reveal"><img src="rohini.webp" alt={d.name} width="240" height="240" /><div><h2>About me</h2><p>{d.about}</p></div></section>
      <section id="skills" className="reveal"><h2>Technical skills</h2>
        <div className="row">{['All', ...Object.keys(d.skills)].map(c => <button key={c} className={c === cat ? 'btn main' : 'btn'} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div>
        <div className="grid">{Object.entries(d.skills).filter(([c]) => cat === 'All' || c === cat).map(([c, s]) => <div className="card pad" key={c}><h3>{c}</h3><ul className="chips float">{s.map((x, i) => <li key={x} style={{ animationDelay: `${-i * .5}s` }}>{x}</li>)}</ul></div>)}</div>
      </section>
      <section id="experience" className="reveal"><h2>Professional experience</h2><ol>{d.experience.map(x => <li key={x.title}><h3>{x.title}</h3><small>{[x.kind, x.when].filter(Boolean).join(', ')}</small><ul>{x.points.map(p => <li key={p}>{p}</li>)}</ul></li>)}</ol></section>
      <section id="education" className="reveal"><h2>Education</h2><ol>{d.education.map(x => <li key={x.title}><h3>{x.title}</h3><small>{x.when}</small><p>{x.points[0]}</p></li>)}</ol><h3>Certifications</h3><ul className="chips">{d.certifications.map(c => <li key={c}>{c}</li>)}</ul></section>
      <section id="github" className="reveal"><h2>GitHub activity</h2><p role="status">{note}</p>
        <div className="grid">{repos?.map(r => <div className="card pad" key={r.id}><h3>{r.name}</h3><p>{r.description}</p>{r.language && <small>{r.language}</small>}<div className="row"><Out href={r.html_url}>View Source Code</Out></div></div>)}</div>
        <div className="row"><Out href={d.github}><GitIcon />Open GitHub profile</Out></div>
      </section>
      <section id="contact" className="reveal"><h2>Contact me</h2>
        <p><a href={`mailto:${d.email}`}>{d.email}</a></p>
        <form onSubmit={send}>
          <label>Name<input name="name" required /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>Message<textarea name="message" rows={5} required minLength={10} /></label>
          <button className="btn main">Open email draft</button>
        </form>
      </section>
    </main>
    <footer><Out href={d.github} cls="link">GitHub</Out><Out href={d.linkedin} cls="link">LinkedIn</Out><a href={`mailto:${d.email}`}>Email</a><span>© {new Date().getFullYear()} {d.name}</span></footer>
  </>
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
