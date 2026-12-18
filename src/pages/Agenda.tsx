import { useState, useCallback, useMemo } from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addDays, addHours, startOfMonth, endOfMonth, startOfDay, endOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Plus, ChevronLeft, ChevronRight, PanelRightOpen, PanelRightClose } from 'lucide-react';
import AvailabilitySidebar from '@/components/agenda/AvailabilitySidebar';
import EventDetailPanel from '@/components/agenda/EventDetailPanel';
import NewReservationModal from '@/components/agenda/NewReservationModal';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '@/styles/agenda-calendar.css';

const locales = { es };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }), getDay, locales });

export interface AgendaEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  tipo: 'guarderia' | 'hotel' | 'estetica';
  padre: string;
  padrePhone?: string;
  cuidador: string;
  perrihijo: string;
  raza?: string;
  photo?: string;
  notas?: string;
}

const today = new Date();
const yesterday = addDays(today, -1);
const tomorrow = addDays(today, 1);

const initialEvents: AgendaEvent[] = [
  {
    id: '1', title: '🌤️ Lencha', perrihijo: 'Lencha', raza: 'Golden Retriever',
    start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 0),
    end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 20, 0),
    tipo: 'guarderia', padre: 'María González', padrePhone: '+52 555 123 4567', cuidador: 'Pedro Sánchez',
    photo: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400',
    notas: 'Traer a las 6pm',
  },
  {
    id: '2', title: '🏨 Max', perrihijo: 'Max', raza: 'Beagle',
    start: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 10, 0),
    end: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 10, 0),
    tipo: 'hotel', padre: 'Ana Martínez', padrePhone: '+52 555 456 7890', cuidador: 'Laura Hernández',
    photo: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=400',
    notas: 'Se queda 3 noches',
  },
  {
    id: '3', title: '🌤️ Mantequilla', perrihijo: 'Mantequilla', raza: 'French Bulldog',
    start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 0),
    end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 20, 0),
    tipo: 'guarderia', padre: 'María González', padrePhone: '+52 555 123 4567', cuidador: 'Pedro Sánchez',
    photo: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400',
    notas: 'Medicamento a las 2pm',
  },
];

const serviceColors: Record<string, { bg: string; text: string }> = {
  guarderia: { bg: '#3DD6C0', text: '#06121E' },
  hotel: { bg: '#1AAFE0', text: '#ffffff' },
  estetica: { bg: '#F0BC6E', text: '#06121E' },
  default: { bg: '#4A6080', text: '#ffffff' },
};

type ViewType = 'day' | 'week' | 'month';

const messages = {
  allDay: 'Todo el día', previous: 'Anterior', next: 'Siguiente', today: 'Hoy',
  month: 'Mes', week: 'Semana', day: 'Día', agenda: 'Agenda',
  date: 'Fecha', time: 'Hora', event: 'Evento', noEventsInRange: 'Sin eventos',
};

export default function Agenda() {
  const [events, setEvents] = useState<AgendaEvent[]>(initialEvents);
  // En celular la semana deja los nombres ilegibles: abre en vista de día.
  const [view, setView] = useState<ViewType>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'day' : 'week'
  );
  const [date, setDate] = useState(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<AgendaEvent | null>(null);
  const [showNewReservation, setShowNewReservation] = useState(false);
  const [newSlotStart, setNewSlotStart] = useState<Date | null>(null);

  const dateRange = useMemo(() => {
    if (view === 'day') return format(date, "EEEE d 'de' MMMM yyyy", { locale: es });
    if (view === 'week') {
      const start = startOfWeek(date, { weekStartsOn: 1 });
      const end = addDays(start, 6);
      return `${format(start, "d MMM", { locale: es })} – ${format(end, "d MMM yyyy", { locale: es })}`;
    }
    return format(date, "MMMM yyyy", { locale: es });
  }, [date, view]);

  const handleSelectEvent = useCallback((event: AgendaEvent) => {
    setSelectedEvent(event);
  }, []);

  const handleSelectSlot = useCallback(({ start }: { start: Date }) => {
    setNewSlotStart(start);
    setShowNewReservation(true);
  }, []);

  const handleNavigate = useCallback((newDate: Date) => setDate(newDate), []);

  const eventStyleGetter = useCallback((event: AgendaEvent) => {
    const colors = serviceColors[event.tipo] || serviceColors.default;
    return {
      style: {
        backgroundColor: colors.bg,
        color: colors.text,
        borderRadius: '8px',
        border: 'none',
        padding: '2px 8px',
        fontSize: '13px',
        fontWeight: 600,
      },
    };
  }, []);

  const handleAddEvent = useCallback((event: AgendaEvent) => {
    setEvents((prev) => [...prev, event]);
  }, []);

  const calendarView = view === 'day' ? Views.DAY : view === 'week' ? Views.WEEK : Views.MONTH;

  return (
    <MainLayout>
      <div className="flex h-[calc(100dvh-9.5rem)] lg:h-[calc(100vh-4rem)] gap-4">
        {/* Main calendar area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground">Agenda</h2>
              <p className="text-sm text-muted-foreground capitalize">{dateRange}</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {/* View tabs */}
              <div className="flex bg-muted rounded-xl p-1">
                {(['day', 'week', 'month'] as ViewType[]).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                      view === v ? 'bg-primary text-primary-foreground shadow-soft' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {v === 'day' ? 'Día' : v === 'week' ? 'Semana' : 'Mes'}
                  </button>
                ))}
              </div>

              {/* Nav arrows */}
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => {
                  const d = view === 'day' ? addDays(date, -1) : view === 'week' ? addDays(date, -7) : addDays(date, -30);
                  setDate(d);
                }}><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => setDate(new Date())}>Hoy</Button>
                <Button variant="ghost" size="icon" onClick={() => {
                  const d = view === 'day' ? addDays(date, 1) : view === 'week' ? addDays(date, 7) : addDays(date, 30);
                  setDate(d);
                }}><ChevronRight className="h-4 w-4" /></Button>
              </div>

              <Button variant="gradient" className="gap-2" onClick={() => { setNewSlotStart(null); setShowNewReservation(true); }}>
                <Plus className="h-4 w-4" /> Nueva reservación
              </Button>

              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
                {sidebarOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Calendar */}
          <div className="flex-1 glass-card p-3 overflow-hidden agenda-calendar">
            <Calendar
              localizer={localizer}
              events={events}
              view={calendarView}
              date={date}
              onNavigate={handleNavigate}
              onView={() => {}}
              onSelectEvent={handleSelectEvent}
              onSelectSlot={handleSelectSlot}
              selectable
              eventPropGetter={eventStyleGetter}
              scrollToTime={(() => {
                const sameDay = events
                  .filter((e) => new Date(e.start).toDateString() === date.toDateString())
                  .map((e) => new Date(e.start).getHours());
                const h = sameDay.length ? Math.max(7, Math.min(...sameDay)) : 7;
                return new Date(2026, 0, 1, h, 0);
              })()}
              min={new Date(2026, 0, 1, 7, 0)}
              max={new Date(2026, 0, 1, 21, 0)}
              step={30}
              timeslots={2}
              toolbar={false}
              messages={messages}
              culture="es"
              formats={{
                dayHeaderFormat: (d: Date) => format(d, "EEEE d 'de' MMMM", { locale: es }),
                dayRangeHeaderFormat: ({ start, end }: { start: Date; end: Date }) =>
                  `${format(start, "d MMM", { locale: es })} – ${format(end, "d MMM", { locale: es })}`,
                weekdayFormat: (d: Date) => format(d, "EEE", { locale: es }),
                timeGutterFormat: (d: Date) => format(d, "h a", { locale: es }),
                eventTimeRangeFormat: () => '',
              }}
              startAccessor="start"
              endAccessor="end"
            />
          </div>
        </div>

        {/* Availability Sidebar */}
        {sidebarOpen && (
          <div className="w-[260px] flex-shrink-0 hidden lg:block">
            <AvailabilitySidebar currentDate={date} view={view} events={events} />
          </div>
        )}
      </div>

      {/* Event detail panel */}
      {selectedEvent && (
        <EventDetailPanel event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}

      {/* New reservation modal */}
      <NewReservationModal
        open={showNewReservation}
        onClose={() => { setShowNewReservation(false); setNewSlotStart(null); }}
        onAdd={handleAddEvent}
        initialStart={newSlotStart}
      />
    </MainLayout>
  );
}
