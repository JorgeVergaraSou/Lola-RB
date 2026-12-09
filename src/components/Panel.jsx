import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, getPhotos, money, receiptUrl } from '../data.js'
import { eventName, fmtDate, updateOrder, useOrders } from '../orders.js'
import Logo from './Logo.jsx'
import { Watermarked } from './Photo.jsx'

const FILTERS = ['Todos', 'Pendiente', 'Aprobado', 'Rechazado']
const HOURS48 = 48 * 3600e3

function Countdown({ since }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const left = Math.max(0, since + HOURS48 - now)
  const p = (n) => String(Math.floor(n)).padStart(2, '0')
  const txt = `${p(left / 3600e3)}:${p((left / 60e3) % 60)}:${p((left / 1e3) % 60)}`
  return left > 0 ? <b className="countdown">{txt}</b> : <b className="countdown">Vencido</b>
}

function Detail({ order, onBack }) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [err, setErr] = useState('')
  const photos = getPhotos(order.eventId).filter((p) => order.photoIds.includes(p.id))

  const reject = (e) => {
    e.preventDefault()
    if (!reason.trim()) return setErr('Escribe un motivo corto para rechazar.')
    updateOrder(order.id, { status: 'Rechazado', reason: reason.trim() })
    setRejecting(false)
  }

  return (
    <section>
      <button className="link" onClick={onBack}>← Pedidos</button>
      <h1 className="title">Pedido #{order.id}</h1>
      <p className="lead">
        <span className={`status s-${order.status}`}>{order.status}</span> · {eventName(order.eventId)} · {fmtDate(order.date)}
      </p>

      <div className="detail">
        <div className="card">
          <h2>Cliente</h2>
          <dl className="dl">
            <dt>Nombre</dt><dd>{order.name}</dd>
            <dt>Email</dt><dd>{order.email}</dd>
            <dt>WhatsApp</dt><dd>{order.whatsapp}</dd>
            <dt>Total</dt><dd><b>{money(order.total)}</b> ({photos.length} {photos.length === 1 ? 'foto' : 'fotos'})</dd>
          </dl>
        </div>

        <div className="card">
          <h2>Comprobante</h2>
          <img className="receipt" src={receiptUrl(order.total)} alt="Comprobante de transferencia de ejemplo" />
          {order.fileName && <p className="hint">Archivo que adjuntó el cliente: {order.fileName} (no se guardó; en la demo se muestra uno genérico)</p>}
        </div>

        <div className="card wide">
          <h2>Fotos elegidas</h2>
          <ul className="thumbs">
            {photos.map((p) => (
              <li key={p.id}>
                <span className="cart-thumb"><Watermarked photo={p} /></span>
                <span className="hint">{p.title}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card wide actions">
          {order.status === 'Pendiente' && !rejecting && (
            <div className="row">
              <button className="btn" onClick={() => updateOrder(order.id, { status: 'Aprobado', approvedAt: Date.now() })}>Aprobar</button>
              <button className="btn ghost" onClick={() => setRejecting(true)}>Rechazar</button>
            </div>
          )}
          {order.status === 'Pendiente' && rejecting && (
            <form className="form" onSubmit={reject} noValidate>
              <label htmlFor="motivo">Motivo del rechazo</label>
              <input id="motivo" value={reason} maxLength={120} onChange={(e) => { setReason(e.target.value); setErr('') }} placeholder="Ej.: el monto no coincide" autoFocus />
              {err && <p className="error" role="alert">{err}</p>}
              <div className="row">
                <button type="button" className="btn ghost" onClick={() => setRejecting(false)}>Cancelar</button>
                <button type="submit" className="btn">Confirmar rechazo</button>
              </div>
            </form>
          )}
          {order.status === 'Aprobado' && (
            <div className="form">
              <h2>Pedido aprobado</h2>
              <a className="btn dl" href="#/" onClick={(e) => e.preventDefault()}>Descargar fotos (enlace de ejemplo)</a>
              <p>Válido por 48 horas · Tiempo restante: <Countdown since={order.approvedAt} /></p>
              <p className="hint">Enlace simulado: no descarga nada. La cuenta regresiva es solo una muestra.</p>
            </div>
          )}
          {order.status === 'Rechazado' && (
            <div className="form">
              <h2>Pedido rechazado</h2>
              <p>Motivo: {order.reason}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Panel({ design }) {
  const orders = useOrders()
  const [logged, setLogged] = useState(false)
  const [filter, setFilter] = useState('Todos')
  const [openId, setOpenId] = useState(null)
  const open = orders.find((o) => o.id === openId)
  const shown = orders.filter((o) => filter === 'Todos' || o.status === filter)
  const count = (f) => (f === 'Todos' ? orders.length : orders.filter((o) => o.status === f).length)

  return (
    <div className={`demo panel d${design.id}`}>
      <header className="top">
        <span className="brand"><Logo size={30} /><span>Panel de Lola</span></span>
        <nav className="top-nav">
          <Link to={`/${design.slug}`} className="navlink">Ver la tienda</Link>
        </nav>
      </header>
      <main className="page">
        {!logged ? (
          <section className="gate">
            <h1 className="title">Panel de Lola</h1>
            <p className="lead">Así recibirías y aprobarías los pedidos de tus clientes. Es una simulación: no hay usuario ni clave.</p>
            <button className="btn block" onClick={() => setLogged(true)}>Entrar como Lola (demo)</button>
          </section>
        ) : open ? (
          <Detail key={open.id} order={open} onBack={() => setOpenId(null)} />
        ) : (
          <section>
            <h1 className="title">Pedidos</h1>
            <p className="lead">{BRAND} · Los pedidos nuevos de la demo aparecen aquí como Pendiente.</p>
            <div className="filters" role="group" aria-label="Filtrar por estado">
              {FILTERS.map((f) => (
                <button key={f} className={`chip${filter === f ? ' on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f} <b>{count(f)}</b>
                </button>
              ))}
            </div>
            {shown.length === 0 ? (
              <div className="card empty"><p>No hay pedidos con este estado.</p></div>
            ) : (
              <ul className="orders">
                {shown.map((o) => (
                  <li key={o.id}>
                    <button className="order-row" onClick={() => setOpenId(o.id)}>
                      <span className="o-name">{o.name}</span>
                      <span className={`status s-${o.status}`}>{o.status}</span>
                      <span className="o-ev">{eventName(o.eventId)}</span>
                      <span className="o-meta">{o.photoIds.length} {o.photoIds.length === 1 ? 'foto' : 'fotos'}</span>
                      <span className="o-total">{money(o.total)}</span>
                      <span className="o-meta">{fmtDate(o.date)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>
      <footer className="foot">Demo visual · Todo es simulado · Datos solo en memoria</footer>
    </div>
  )
}
