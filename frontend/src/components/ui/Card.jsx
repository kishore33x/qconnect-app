export default function Card({ children, className = '' }) {
  return <div className={`rounded-3xl border border-white/70 bg-white p-6 shadow-soft ${className}`}>{children}</div>;
}
