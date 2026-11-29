import { useEffect, useRef, useState } from 'react'
import './App.css'

type Project = { name: string; description: string | null; html_url: string; language: string | null; stargazers_count: number; fork: boolean; live?: boolean; hosting?: string; screenshot?: string; stack?: string[] }
const featuredProjects: Project[] = [
  { name: 'Sip', description: 'A tea and coffee directory for discovering drinks, recording favorites, and exploring top-rated pours.', html_url: 'https://wwllnn.github.io/sip/', language: null, stargazers_count: 0, fork: false, live: true, hosting: 'GitHub Pages', screenshot: 'projects/sip.png', stack: ['Angular', 'TypeScript', 'Supabase', 'Tailwind CSS'] },
  { name: 'Discloud', description: 'A full-stack web application built with Angular and a C#/.NET backend, with PostgreSQL data hosted on Neon.', html_url: 'https://discloud-a6ib.onrender.com/', language: null, stargazers_count: 0, fork: false, live: true, hosting: 'Render + Neon', screenshot: 'projects/discloud.png', stack: ['Angular', 'TypeScript', 'C#', '.NET', 'PostgreSQL'] },
  { name: 'Game Lab', description: 'A collection of eight browser games with online leaderboards powered by Java and Spring Boot.', html_url: 'https://game-lab-production-327e9784.up.railway.app/', language: null, stargazers_count: 0, fork: false, live: true, hosting: 'Railway', screenshot: 'projects/game-lab.png', stack: ['React', 'TypeScript', 'Java', 'Spring Boot', 'SQL'] },
  { name: 'Stonks', description: 'A paper-trading dashboard with portfolio tracking, historical performance charts, and stock watchlists.', html_url: 'https://stonks-6kh1.onrender.com/', language: null, stargazers_count: 0, fork: false, live: true, hosting: 'Render', screenshot: 'projects/stonks.png', stack: ['React', 'FastAPI', 'Python', 'TypeScript', 'Tailwind CSS'] },
]
function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name === 'github' ? <><path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7M15 22v-3.5c0-1 .1-1.5-.5-2 3.3-.4 6.7-1.6 6.7-7.3 0-1.6-.6-2.8-1.5-3.8.2-.4.6-1.8-.2-3.7 0 0-1.2-.4-4 1.4a13.7 13.7 0 0 0-7 0C5.7 1.3 4.5 1.7 4.5 1.7c-.8 1.9-.4 3.3-.2 3.7C3.4 6.4 2.8 7.6 2.8 9.2c0 5.7 3.4 6.9 6.7 7.3-.5.5-.5 1.3-.5 2V22" /></> : name === 'code' ? <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18" /></> : name === 'star' ? <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" /> : name === 'folder' ? <path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm0 1h18" /> : name === 'spark' ? <><path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z" /></> : <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18" /></>}</svg>
}
function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const context = ctx
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    type Star = { x: number; y: number; light: number; size: number }
    let stars: Star[] = []
    let edges: [number, number][] = []
    let width = 0, height = 0, frame = 0, lastTime = 0
    const mouse = { x: -1000, y: -1000 }
    // Stable, irregular star positions; each region holds its own hidden shape.
    const random = (seed: number) => {
      const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
      return value - Math.floor(value)
    }
    const shapes = [
      [[.12,.40],[.30,.17],[.47,.42],[.72,.29],[.86,.60],[.56,.78]],
      [[.16,.28],[.43,.15],[.73,.31],[.62,.61],[.33,.70],[.18,.53]],
      [[.13,.66],[.32,.43],[.40,.18],[.57,.39],[.81,.25],[.74,.73]],
    ]
    function draw(time: number) {
      frame = 0
      const delta = Math.min((time - lastTime) / 1000 || .016, .05)
      lastTime = time
      context.clearRect(0, 0, width, height)
      let animating = false
      for (const star of stars) {
        const distance = Math.hypot(star.x - mouse.x, star.y - mouse.y)
        const proximity = Math.max(0, 1 - distance / 190)
        const target = preference.matches ? 0 : proximity * proximity
        star.light += (target - star.light) * (1 - Math.exp(-delta * (target > star.light ? 9 : 2.3)))
        if (Math.abs(target - star.light) > .001) animating = true
      }
      context.lineWidth = .8
      for (const [a, b] of edges) {
        const from = stars[a], to = stars[b]
        const light = Math.min(from.light, to.light)
        if (light < .005) continue
        context.strokeStyle = 'rgba(220, 220, 220, ' + light * .65 + ')'
        context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(to.x, to.y); context.stroke()
      }
      for (const star of stars) {
        if (star.light > .015) {
          const glow = context.createRadialGradient(star.x, star.y, 0, star.x, star.y, 12)
          glow.addColorStop(0, 'rgba(235, 235, 235, ' + star.light * .25 + ')')
          glow.addColorStop(1, 'rgba(235, 235, 235, 0)')
          context.fillStyle = glow; context.fillRect(star.x - 12, star.y - 12, 24, 24)
        }
        context.fillStyle = 'rgba(215, 215, 215, ' + (.12 + star.light * .85) + ')'
        context.beginPath(); context.arc(star.x, star.y, star.size + star.light * 1.2, 0, Math.PI * 2); context.fill()
      }
      if (animating) frame = requestAnimationFrame(draw)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw) }
    function resize() {
      width = window.innerWidth; height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr; canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = []; edges = []
      for (let row = 0; row * 220 < height; row++) {
        for (let col = 0; col * 250 < width; col++) {
          const seed = row * 37 + col * 13 + 1
          const shape = shapes[Math.floor(random(seed) * shapes.length)]
          const offset = stars.length
          for (const [x, y] of shape) stars.push({
            x: col * 250 + x * 250 + (random(seed + x) - .5) * 16,
            y: row * 220 + y * 220 + (random(seed + y + 5) - .5) * 16,
            light: 0, size: .65 + random(seed + x + y) * .5,
          })
          for (let i = 0; i < shape.length - 1; i++) edges.push([offset + i, offset + i + 1])
          if (random(seed + 8) > .5) edges.push([offset + 1, offset + 4])
          // Unconnected distant stars keep the backdrop from reading as a grid.
          for (let i = 0; i < 7; i++) stars.push({ x: col * 250 + random(seed + i * 3 + 50) * 250, y: row * 220 + random(seed + i * 7 + 70) * 220, light: 0, size: .5 })
        }
      }
      schedule()
    }
    function move(event: PointerEvent) {
      if (event.pointerType === 'touch' || preference.matches) return
      mouse.x = event.clientX; mouse.y = event.clientY; schedule()
    }
    function leave() { mouse.x = -1000; mouse.y = -1000; schedule() }
    function visibility() { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; leave() } else schedule() }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    window.addEventListener('blur', leave)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', visibility)
    preference.addEventListener('change', leave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', leave)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', visibility)
      preference.removeEventListener('change', leave)
    }
  }, [])
  return <canvas className="background" ref={canvasRef} aria-hidden="true" />
}
function App() {
  const [projects, setProjects] = useState<Project[]>(featuredProjects)
  const [username, setUsername] = useState('wwllnn')
  const [connected, setConnected] = useState('wwllnn')
  const [filter, setFilter] = useState('All projects')
  const [showConnect, setShowConnect] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const languages = ['All projects', ...new Set(projects.map(p => p.language).filter((p): p is string => !!p))]
  const visible = projects.filter(p => filter === 'All projects' || p.language === filter)
  async function connect(event: React.FormEvent) {
    event.preventDefault(); const handle = username.trim(); if (!handle) return
    setLoading(true); setError('')
    try {
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}/repos?sort=updated&per_page=100`)
      if (!response.ok) throw new Error(response.status === 404 ? 'That GitHub username could not be found.' : 'GitHub is unavailable right now. Please try again shortly.')
      const repos: Project[] = await response.json()
      setProjects(handle.toLowerCase() === 'wwllnn' ? [...featuredProjects, ...repos.filter(repo => repo.name.toLowerCase() !== 'game-lab')] : repos); setConnected(handle); setFilter('All projects'); setShowConnect(false)
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to connect. Please try again.') }
    finally { setLoading(false) }
  }
  return <>
    <Background />
    <div className="page-shell">
      <header><a className="wordmark" href="#" aria-label="Home"><span className="brand-icon"><Icon name="code" size={18}/></span>William Nguyen<span className="muted name-period">.</span></a><nav aria-label="Main navigation"><a className="nav-active" href="#projects">Projects</a><a className="github-nav" href={connected ? `https://github.com/${connected}` : 'https://github.com'} target="_blank" rel="noreferrer"><Icon name="github" size={17}/><span>GitHub</span></a></nav></header>
      <main>
        <section className="hero">
          
          <h1>William Nguyen<span className="role">Software Developer</span></h1>
          <div className="hero-actions"><a className="primary-button" href="#projects"><Icon name="folder" size={17}/> View my work</a><a className="text-button" href="https://github.com/wwllnn" target="_blank" rel="noreferrer"><Icon name="github" size={18}/> GitHub profile</a></div>
        </section>
        <section className="projects-section" id="projects">
          <div className="section-heading"><div><h2>Projects<span className="count">{String(projects.length).padStart(2, '0')}</span></h2></div></div>
          {showConnect && <form className="connect-form" onSubmit={connect}><label htmlFor="username">Your GitHub username</label><div><input id="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. octocat" autoComplete="off" required autoFocus pattern="[a-zA-Z0-9-]+" maxLength={39}/><button className="primary-button" disabled={loading}>{loading ? 'Loading…' : 'Load repositories'}</button><button type="button" className="text-button" onClick={() => setShowConnect(false)}>Cancel</button></div><p>Shows up to 100 public repositories, most recently updated first.</p>{error && <p role="alert" className="error">{error}</p>}</form>}
          <div className="filter-bar" role="group" aria-label="Filter projects by language">{languages.map(language => <button key={language} className={filter === language ? 'filter active' : 'filter'} onClick={() => setFilter(language)} aria-pressed={filter === language}>{language}</button>)}<span className="project-total">{visible.length} projects</span></div>
          <div className={`project-grid${visible.length > 0 && visible.length % 2 === 0 ? ' featured-grid' : ''}`}>{visible.map((project, index) => <a className={`project-card visual-${index % 6}`} key={project.html_url} href={project.html_url} target="_blank" rel="noreferrer"><div className="card-visual">{project.screenshot ? <img className="project-screenshot" src={import.meta.env.BASE_URL + project.screenshot} alt={project.name + ' website screenshot'} loading="lazy" width="1440" height="900"/> : <Icon name="github" size={44}/>}</div><div className="card-body"><h3>{project.name}<span className="card-plus" aria-hidden="true">+</span></h3>{project.description && <p>{project.description}</p>}{project.stack && <ul className="stack-tags" aria-label={project.name + ' tech stack'}>{project.stack.map(technology => <li key={technology}>{technology}</li>)}</ul>}<div className="card-meta"><span><i className={`language-dot ${project.language?.toLowerCase()}`}/>{project.hosting || project.language || 'Repository'}</span>{project.live ? <span className="live-label">Visit site</span> : connected ? <span className="stars"><Icon name="star" size={13}/>{project.stargazers_count}</span> : <span className="example-label">Example · explore topic</span>}</div></div></a>)}</div>
          {visible.length === 0 && <p className="empty-state">No public repositories here yet. Your next idea can be the first.</p>}
          <div className="projects-bottom"><a href="https://github.com/wwllnn?tab=repositories" target="_blank" rel="noreferrer">All repositories on GitHub</a></div>
        </section>
      </main>
      <footer><span>William Nguyen</span><a href="#">Back to top</a></footer>
    </div>
  </>
}
export default App
