// Logo de prueba: anillo de lente + "L"
export default function Logo({ size = 32, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" role="img" aria-label="Logo de prueba" className="logo">
      <circle cx="14" cy="14" r="12" fill="none" stroke={color} strokeWidth="2" />
      <path d="M10 7v14h9" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
