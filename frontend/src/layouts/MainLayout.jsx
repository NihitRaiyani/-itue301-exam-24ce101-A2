import GlassNavbar from '../components/GlassNavbar';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <GlassNavbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-page-enter">
        {children}
      </main>
    </div>
  );
}
