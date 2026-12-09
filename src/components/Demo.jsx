import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { addOrder } from '../orders.js'
import { ALIAS, BRAND, EVENTS, PRICE, getPhotos, money } from '../data.js'
import Logo from './Logo.jsx'
import { PhotoCard, Watermarked } from './Photo.jsx'

const EMPTY_FORM = { nombre: '', email: '', whatsapp: '' }

export default function Demo({ design }) {
  const [step, setStep] = useState('events') // events | gate | gallery | cart | order | done
  const [eventId, setEventId] = useState(null)
  const [selected, setSelected] = useState([])
  const [light, setLight] = useState(null) // índice de la foto abierta
  const [form, setForm] = useState(EMPTY_FORM)
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [copied, setCopied] = useState(false)

  const event = EVENTS.find((e) => e.id === eventId)
  const photos = useMemo(() => (eventId ? getPhotos(eventId) : []), [eventId])
  const chosen = photos.filter((p) => selected.includes(p.id))
  const total = chosen.length * PRICE

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step])

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const go = (s) => setStep(s)

  const openEvent = (id) => {
    if (id !== eventId) setSelected([])
    setEventId(id)
    go('gate')
  }

  const reset = () => {
    setSelected([])
    setForm(EMPTY_FORM)
    setFile(null)
    setErrors({})
    setEventId(null)
    go('events')
  }

  return (
    <div className={`demo d${design.id}`}>
      <header className="top">
        <button className="brand" onClick={() => go('events')} aria-label="Ir a Eventos">
          <Logo size={30} />
          <span>{BRAND}</span>
        </button>
        <nav className="top-nav">
          <button className={step === 'events' ? 'on' : ''} onClick={() => go('events')}>
            Eventos
          </button>
          {eventId && (
            <button className={step === 'cart' || step === 'order' ? 'on' : ''} onClick={() => go('cart')}>
              Carrito <b className="badge">{selected.length}</b>
            </button>
          )}
        </nav>
      </header>

      <main className="page">
        {step === 'events' && <Events onOpen={openEvent} />}
        {step === 'gate' && <Gate event={event} onOk={() => go('gallery')} onBack={() => go('events')} />}
        {step === 'gallery' && (
          <Gallery
            event={event}
            photos={photos}
            selected={selected}
            onToggle={toggle}
            onOpen={setLight}
            onCart={() => go('cart')}
            onBack={() => go('events')}
          />
        )}
        {step === 'cart' && (
          <Cart chosen={chosen} total={total} onRemove={toggle} onMore={() => go('gallery')} onNext={() => go('order')} />
        )}
        {step === 'order' && (
          <Order
            total={total}
            count={chosen.length}
            form={form}
            setForm={setForm}
            file={file}
            setFile={setFile}
            errors={errors}
            setErrors={setErrors}
            copied={copied}
            setCopied={setCopied}
            onBack={() => go('cart')}
            onSend={() => {
              addOrder({ name: form.nombre, email: form.email, whatsapp: form.whatsapp, eventId, photoIds: selected, fileName: file?.name })
              go('done')
            }}
          />
        )}
        {step === 'done' && <Done onReset={reset} />}
      </main>

      {light !== null && step === 'gallery' && (
        <Lightbox
          photos={photos}
          index={light}
          selected={selected}
          onToggle={toggle}
          onClose={() => setLight(null)}
          onMove={setLight}
        />
      )}
      <footer className="foot">
        Demo visual · Todo es simulado
        <Link to={`/${design.slug}/panel`}>Panel de Lola</Link>
      </footer>
    </div>
  )
}

/* ---------------- a) Eventos ---------------- */
function Events({ onOpen }) {
  return (
    <section>
      <h1 className="title">Eventos</h1>
      <p className="lead">Elige tu evento para ver tus fotos. Necesitarás la clave que te dio la escuela o el jardín.</p>
      <ul className="events">
        {EVENTS.map((e) => (
          <li key={e.id}>
            <button className="event-card" onClick={() => onOpen(e.id)}>
              <span className="event-cover">
                <img src={getPhotos(e.id)[0].src} alt="" draggable="false" />
              </span>
              <span className="event-info">
                <span className="event-name">{e.name}</span>
                <span className="event-date">{e.date}</span>
                <span className="event-cta">Entrar →</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------- b) Clave ---------------- */
function Gate({ event, onOk, onBack }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])

  const submit = (e) => {
    e.preventDefault()
    if (value.trim().toLowerCase() === event.key) onOk()
    else setError('La clave no es correcta. Revísala e inténtalo de nuevo.')
  }

  return (
    <section className="gate">
      <h1 className="title">{event.name}</h1>
      <p className="lead">{event.date}</p>
      <form onSubmit={submit} className="card form" noValidate>
        <label htmlFor="clave">Escribe la clave del evento</label>
        <input
          id="clave"
          ref={ref}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError('')
          }}
          placeholder="Ej.: 000-0000"
          autoComplete="off"
          aria-invalid={!!error}
          aria-describedby={error ? 'clave-error' : 'clave-hint'}
        />
        {error ? (
          <p id="clave-error" className="error" role="alert">
            {error}
          </p>
        ) : (
          <p id="clave-hint" className="hint">
            Claves de la demo: 489-2026 (Escuela 489) y 969-2026 (Jardín 969).
          </p>
        )}
        <div className="row">
          <button type="button" className="btn ghost" onClick={onBack}>
            Volver
          </button>
          <button type="submit" className="btn">
            Entrar
          </button>
        </div>
      </form>
    </section>
  )
}

/* ---------------- c) Galería ---------------- */
function Gallery({ event, photos, selected, onToggle, onOpen, onCart, onBack }) {
  return (
    <section>
      <button className="link" onClick={onBack}>
        ← Eventos
      </button>
      <h1 className="title">{event.name}</h1>
      <p className="lead">
        {photos.length} fotos · {money(PRICE)} cada una. Toca una foto para verla en grande y usa “+” para elegirla.
      </p>
      <div className="gallery">
        {photos.map((p, i) => (
          <PhotoCard key={p.id} photo={p} selected={selected.includes(p.id)} onOpen={() => onOpen(i)} onToggle={() => onToggle(p.id)} />
        ))}
      </div>
      <div className="cartbar">
        <span>
          {selected.length} {selected.length === 1 ? 'foto' : 'fotos'} · <b>{money(selected.length * PRICE)}</b>
        </span>
        <button className="btn" disabled={!selected.length} onClick={onCart}>
          Ver carrito
        </button>
      </div>
    </section>
  )
}

/* ---------------- d) Foto en grande ---------------- */
function Lightbox({ photos, index, selected, onToggle, onClose, onMove }) {
  const p = photos[index]
  const isSel = selected.includes(p.id)
  const prev = () => onMove((index - 1 + photos.length) % photos.length)
  const next = () => onMove((index + 1) % photos.length)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  })

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={p.title} onClick={onClose}>
      <div className="lb-inner" onClick={(e) => e.stopPropagation()}>
        <button className="lb-close" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>
        <div className="lb-stage">
          <button className="lb-nav" onClick={prev} aria-label="Foto anterior">
            ‹
          </button>
          <Watermarked photo={p} className="lb-photo" />
          <button className="lb-nav" onClick={next} aria-label="Foto siguiente">
            ›
          </button>
        </div>
        <div className="lb-bar">
          <span>
            {p.title} · {index + 1}/{photos.length}
          </span>
          <button className={`btn${isSel ? ' on' : ''}`} onClick={() => onToggle(p.id)} aria-pressed={isSel}>
            {isSel ? '✓ Seleccionada' : 'Seleccionar foto'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- e) Carrito ---------------- */
function Cart({ chosen, total, onRemove, onMore, onNext }) {
  return (
    <section>
      <h1 className="title">Tu carrito</h1>
      {chosen.length === 0 ? (
        <div className="card empty">
          <p>Todavía no elegiste ninguna foto.</p>
          <button className="btn" onClick={onMore}>
            Ir a la galería
          </button>
        </div>
      ) : (
        <div className="cart">
          <ul className="cart-items">
            {chosen.map((p) => (
              <li key={p.id} className="cart-item">
                <span className="cart-thumb">
                  <Watermarked photo={p} />
                </span>
                <span className="cart-name">{p.title}</span>
                <span className="cart-price">{money(PRICE)}</span>
                <button className="link danger" onClick={() => onRemove(p.id)} aria-label={`Quitar ${p.title}`}>
                  Quitar
                </button>
              </li>
            ))}
          </ul>
          <aside className="card summary">
            <div className="sum-row">
              <span>Precio por foto</span>
              <span>{money(PRICE)}</span>
            </div>
            <div className="sum-row">
              <span>Fotos</span>
              <span>{chosen.length}</span>
            </div>
            <div className="sum-row total">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
            <button className="btn block" onClick={onNext}>
              Continuar con el pedido
            </button>
            <button className="btn ghost block" onClick={onMore}>
              Seguir eligiendo
            </button>
          </aside>
        </div>
      )}
    </section>
  )
}

/* ---------------- f) Pedido ---------------- */
function Order({ total, count, form, setForm, file, setFile, errors, setErrors, copied, setCopied, onBack, onSend }) {
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.nombre.trim()) er.nombre = 'Escribe tu nombre.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Escribe un email válido.'
    if (form.whatsapp.replace(/\D/g, '').length < 8) er.whatsapp = 'Escribe un WhatsApp válido (solo números).'
    if (!file) er.file = 'Adjunta el comprobante de la transferencia.'
    setErrors(er)
    if (!Object.keys(er).length) onSend()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ALIAS)
    } catch {
      /* sin portapapeles: no pasa nada en la demo */
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section>
      <h1 className="title">Tu pedido</h1>
      <p className="lead">
        {count} {count === 1 ? 'foto' : 'fotos'} · Total <b>{money(total)}</b>
      </p>
      <form className="order" onSubmit={submit} noValidate>
        <div className="card form">
          <h2>1. Tus datos</h2>
          <Field id="nombre" label="Nombre y apellido" error={errors.nombre}>
            <input id="nombre" value={form.nombre} onChange={set('nombre')} autoComplete="name" />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
          </Field>
          <Field id="whatsapp" label="WhatsApp" error={errors.whatsapp}>
            <input id="whatsapp" type="tel" inputMode="tel" value={form.whatsapp} onChange={set('whatsapp')} autoComplete="tel" />
          </Field>
        </div>

        <div className="card form">
          <h2>2. Transfiere {money(total)}</h2>
          <p className="hint">Alias de ejemplo (demo):</p>
          <div className="alias">
            <code>{ALIAS}</code>
            <button type="button" className="btn ghost small" onClick={copy}>
              {copied ? '¡Copiado!' : 'Copiar'}
            </button>
          </div>
          <p className="hint">Titular: {BRAND}</p>

          <h2>3. Comprobante</h2>
          <Field id="comprobante" label="Adjuntar comprobante" error={errors.file}>
            <input
              id="comprobante"
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </Field>
          {file && <p className="hint">Archivo elegido: {file.name} (no se sube a ningún lado)</p>}
        </div>

        <div className="row">
          <button type="button" className="btn ghost" onClick={onBack}>
            Volver al carrito
          </button>
          <button type="submit" className="btn">
            Enviar pedido
          </button>
        </div>
      </form>
    </section>
  )
}

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/* ---------------- g) Final ---------------- */
function Done({ onReset }) {
  return (
    <section className="done">
      <div className="done-mark" aria-hidden="true">
        ✓
      </div>
      <h1 className="title">Pedido enviado</h1>
      <p className="lead">Lola revisará tu pago y te habilitará la descarga por 48 horas.</p>
      <button className="btn" onClick={onReset}>
        Volver al inicio de la demo
      </button>
    </section>
  )
}
