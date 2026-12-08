import NavBar from '../components/NavBar';

export default function MainLayout({ children }) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="ambient-backdrop" aria-hidden="true" />
      <div className="ambient-halo ambient-halo-warm" aria-hidden="true" />
      <div className="ambient-halo ambient-halo-sienna" aria-hidden="true" />
      <div className="relative z-10 flex flex-col min-h-screen">
        <NavBar />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
