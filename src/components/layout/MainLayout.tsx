import { ReactNode, useEffect, useRef, useState } from 'react';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

interface MainLayoutProps {
  children: ReactNode;
}

const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 1024;

export function MainLayout({ children }: MainLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Si la pantalla crece a escritorio (p. ej. tableta girada) el menú móvil se cierra.
  useEffect(() => {
    const onResize = () => { if (!isMobile()) setMobileOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Mientras el menú móvil está abierto, el resto de la página queda inerte
  // (no recibe foco ni clics); al cerrarlo, el foco regresa a "Más".
  useEffect(() => {
    const inert = mobileOpen && isMobile();
    for (const el of [mainRef.current, navRef.current]) {
      if (el) (el as HTMLElement & { inert: boolean }).inert = inert;
    }
    if (!mobileOpen && wasOpen.current) moreRef.current?.focus();
    wasOpen.current = mobileOpen;
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-background paw-pattern flex">
      <Sidebar mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
      <main ref={mainRef} className="flex-1 p-4 lg:p-8 pt-6 lg:pt-8 pb-28 lg:pb-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      <BottomNav ref={navRef} moreRef={moreRef} onMore={() => setMobileOpen(true)} moreOpen={mobileOpen} />
    </div>
  );
}
