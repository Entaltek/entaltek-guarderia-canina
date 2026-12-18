import { forwardRef, RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { LayoutDashboard, CalendarCheck, CalendarDays, Dog, Menu } from 'lucide-react';

// Navegación inferior para celular: los destinos del día a día al alcance del
// pulgar. El resto de las secciones sigue en el menú lateral ("Más").
const items = [
  { icon: LayoutDashboard, label: 'Inicio', path: '/' },
  { icon: CalendarCheck, label: 'Asistencia', path: '/attendance' },
  { icon: CalendarDays, label: 'Agenda', path: '/agenda' },
  { icon: Dog, label: 'Perrihijos', path: '/dogs' },
];

interface BottomNavProps {
  onMore: () => void;
  moreOpen: boolean;
  moreRef?: RefObject<HTMLButtonElement>;
}

export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(function BottomNav({ onMore, moreOpen, moreRef }, ref) {
  const { pathname } = useLocation();
  const inMain = items.some((i) => i.path === pathname);
  const itemClass = (active: boolean) =>
    cn(
      'flex-1 flex flex-col items-center justify-center gap-0.5 text-xs font-medium min-h-[56px]',
      active ? 'text-primary-foreground' : 'text-muted-foreground'
    );
  return (
    <nav
      ref={ref}
      aria-label="Secciones principales"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border flex pb-[env(safe-area-inset-bottom)]"
    >
      {items.map((item) => {
        const active = pathname === item.path;
        return (
          <Link key={item.path} to={item.path} className={itemClass(active)} aria-current={active ? 'page' : undefined}>
            <span className={cn('px-4 py-1 rounded-full', active && 'bg-primary')}>
              <item.icon className="h-5 w-5" />
            </span>
            <span className={active ? 'text-foreground font-semibold' : undefined}>{item.label}</span>
          </Link>
        );
      })}
      <button
        ref={moreRef}
        type="button"
        onClick={onMore}
        aria-expanded={moreOpen}
        aria-haspopup="dialog"
        aria-label={inMain ? 'Más secciones' : 'Más secciones (estás en una de ellas)'}
        className={itemClass(!inMain)}
      >
        <span className={cn('px-4 py-1 rounded-full', !inMain && 'bg-primary')}>
          <Menu className="h-5 w-5" />
        </span>
        <span className={!inMain ? 'text-foreground font-semibold' : undefined}>Más</span>
      </button>
    </nav>
  );
});
