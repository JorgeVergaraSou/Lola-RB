// Foto con marca de agua superpuesta (CSS). La marca no recibe clics ni se puede seleccionar.
export function Watermarked({ photo, className = '', ...rest }) {
  return (
    <span className={`wm-wrap ${className}`}>
      <img src={photo.src} alt={photo.title} width={photo.w} height={photo.h} draggable="false" onContextMenu={(e) => e.preventDefault()} {...rest} />
      <span className="wm" aria-hidden="true" />
    </span>
  )
}

export function PhotoCard({ photo, selected, onOpen, onToggle }) {
  return (
    <div className={`photo-card${selected ? ' is-selected' : ''}`} style={{ '--ar': `${photo.w} / ${photo.h}` }}>
      <button type="button" className="photo-open" onClick={onOpen} aria-label={`Ver ${photo.title} en grande`}>
        <Watermarked photo={photo} />
      </button>
      <button
        type="button"
        className="photo-check"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={selected ? `Quitar ${photo.title} de la selección` : `Seleccionar ${photo.title}`}
      >
        {selected ? '✓' : '+'}
      </button>
      <span className="photo-label">{photo.title}</span>
    </div>
  )
}
