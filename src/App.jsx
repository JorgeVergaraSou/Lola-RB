import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { DESIGNS } from './data.js'
import Logo from './components/Logo.jsx'
import Demo from './components/Demo.jsx'
import Panel from './components/Panel.jsx'

function Chooser() {
  return (
    <main className="chooser">
      <header className="chooser-head">
        <Logo size={56} />
        <h1>Elige tu diseño</h1>
        <p>Lola Rosende Bilbao · Fotografía de eventos. Abre cada demo, recórrela completa y dime cuál te gusta más.</p>
      </header>
      <ul className="chooser-grid">
        {DESIGNS.map((d) => (
          <li key={d.id} className="chooser-card">
            <div className="swatches" aria-hidden="true">
              {d.swatch.map((c) => (
                <span key={c} style={{ background: c }} />
              ))}
            </div>
            <span className="chooser-num">Diseño {d.id}</span>
            <h2>{d.name}</h2>
            <p>{d.desc}</p>
            <Link className="chooser-btn" to={`/${d.slug}`}>
              Ver demo
            </Link>
          </li>
        ))}
      </ul>
      <p className="chooser-foot">Todo es simulado: no se envían datos, no hay pagos ni descargas reales.</p>
    </main>
  )
}

function DemoRoute() {
  const { slug } = useParams()
  const design = DESIGNS.find((d) => d.slug === slug)
  if (!design) return <Navigate to="/" replace />
  return (
    <>
      <Demo key={design.id} design={design} />
      <Link className="back-fab" to="/">
        ← Volver a elegir diseño
      </Link>
    </>
  )
}

function PanelRoute() {
  const { slug } = useParams()
  const design = DESIGNS.find((d) => d.slug === slug)
  if (!design) return <Navigate to="/" replace />
  return <Panel key={design.id} design={design} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Chooser />} />
      <Route path="/:slug/panel" element={<PanelRoute />} />
      <Route path="/:slug" element={<DemoRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
