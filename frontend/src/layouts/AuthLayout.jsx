export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="ambient-canvas" aria-hidden="true" />
      <div className="ambient-ring ambient-ring-gold" aria-hidden="true" />
      <div className="ambient-ring ambient-ring-silver" aria-hidden="true" />
      <div className="relative z-10 w-full max-w-5xl">{children}</div>
    </div>
  );
}
