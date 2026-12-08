export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="ambient-backdrop" aria-hidden="true" />
      <div className="ambient-halo ambient-halo-warm" aria-hidden="true" />
      <div className="ambient-halo ambient-halo-sienna" aria-hidden="true" />
      <div className="relative z-10 w-full max-w-5xl animate-page-enter">{children}</div>
    </div>
  );
}
