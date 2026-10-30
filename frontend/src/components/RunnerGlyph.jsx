export default function RunnerGlyph({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="38" fill="rgba(255, 107, 53, 0.12)" />
      <circle cx="48" cy="16" r="6" fill="#ff6b35" />
      <path
        d="M44 24c-2.5 4-7 8-13 10l-8 12 7 2 6-9 8 5-10 18 8 3 12-20-6-10 9-2 4 8 7-2-6-12-12-3z"
        fill="#ff6b35"
      />
      <path
        d="M20 62c8 6 18 8 28 4"
        stroke="#2dd4bf"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
