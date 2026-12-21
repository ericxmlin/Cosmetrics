export function Mark() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="mark" aria-hidden="true">
      <path d="M39 15A17.5 17.5 0 1 0 39.7 31.6" stroke="currentColor" strokeWidth="4.5" />
      <ellipse
        cx="24"
        cy="24"
        rx="24.5"
        ry="6.8"
        transform="rotate(-31 24 24)"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="38.8" cy="15" r="2.5" fill="currentColor" />
      <circle className="satellite" cx="38.5" cy="31.9" r="3.5" fill="currentColor" />
    </svg>
  )
}

export function Logo({ name }: { name: string }) {
  return (
    <a className="brand inline-flex items-center" href="#home">
      <Mark />
      {name}
    </a>
  )
}
