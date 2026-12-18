import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Dog,
  Users,
  CalendarCheck,
  CalendarDays,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bone,
  ClipboardList,
  X,
  UserCheck,
  LogOut,
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Inicio', path: '/' },
  { icon: Dog, label: 'Perrihijos', path: '/dogs' },
  { icon: Users, label: 'Padres', path: '/owners' },
  { icon: UserCheck, label: 'Cuidadores', path: '/employees' },
  { icon: CalendarCheck, label: 'Asistencia', path: '/attendance' },
  { icon: CalendarDays, label: 'Agenda', path: '/agenda' },
  { icon: ClipboardList, label: 'Servicios', path: '/services' },
  { icon: Settings, label: 'Configuración', path: '/settings' },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

export function Sidebar({ mobileOpen, onMobileOpenChange: setMobileOpen }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1024);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!(mobileOpen && isMobile)) return;
    // El panel no recibe foco hasta terminar su animación de entrada (300 ms).
    const id = window.setTimeout(() => closeRef.current?.focus(), 320);
    return () => window.clearTimeout(id);
  }, [mobileOpen, isMobile]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen, setMobileOpen]);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    // Replace with real auth logout when backend is connected
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Menú principal"
        role={mobileOpen && isMobile ? 'dialog' : undefined}
        aria-modal={mobileOpen && isMobile ? true : undefined}
        className={cn(
          "fixed left-0 top-0 h-full bg-card border-r border-border z-50 transition-all duration-300 flex flex-col",
          collapsed ? "w-20" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full invisible lg:visible lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="p-4 flex items-center gap-3 border-b border-border">
          <Button
            ref={closeRef}
            variant="ghost"
            size="icon"
            className="lg:hidden order-last ml-auto"
            aria-label="Cerrar menú"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
          <div className="w-12 h-12 rounded-2xl gradient-warm flex items-center justify-center shadow-soft flex-shrink-0">
            <Bone className="h-6 w-6 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="font-display text-xl font-bold text-foreground">Entaltek</h1>
              <p className="text-xs text-muted-foreground">Guardería Canina</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && (
                  <span className="font-medium animate-fade-in">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout & Collapse Toggle */}
        <div className="p-4 border-t border-border space-y-2">
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "w-full text-destructive hover:bg-destructive/10 hover:text-destructive",
              collapsed ? "justify-center" : "justify-start"
            )}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span className="ml-2">Cerrar sesión</span>}
          </Button>
          <div className="hidden lg:block">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <>
                  <ChevronLeft className="h-5 w-5 mr-2" />
                  <span>Colapsar</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </aside>

      {/* Spacer for main content */}
      <div className={cn("hidden lg:block flex-shrink-0 transition-all duration-300", collapsed ? "w-20" : "w-64")} />
    </>
  );
}
