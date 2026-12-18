import { useMemo } from 'react';
import { format, addDays, startOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';
import { Dog, Users } from 'lucide-react';
import type { AgendaEvent } from '@/pages/Agenda';
import { useAttendance } from '@/data/attendanceStore';

interface Props {
  currentDate: Date;
  view: string;
  events: AgendaEvent[];
}

const mockAvailability = [
  { fecha: '2026-03-20', ocupados: 3, maxima: 20 },
  { fecha: '2026-03-21', ocupados: 8, maxima: 20 },
  { fecha: '2026-03-22', ocupados: 20, maxima: 20 },
  { fecha: '2026-03-23', ocupados: 12, maxima: 20 },
  { fecha: '2026-03-24', ocupados: 5, maxima: 20 },
  { fecha: '2026-03-25', ocupados: 0, maxima: 20 },
  { fecha: '2026-03-26', ocupados: 15, maxima: 20 },
];

function getBarColor(pct: number) {
  if (pct >= 1) return '#EF4444';
  if (pct >= 0.75) return '#F0BC6E';
  return '#3DD6C0';
}

export default function AvailabilitySidebar({ currentDate, view, events }: Props) {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayData = mockAvailability.find((d) => d.fecha === todayStr);
  const activosAhora = useAttendance().filter((c) => c.status === 'active').length;
  const libresHoy = (todayData?.maxima ?? 20) - activosAhora;

  const days = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      const dateStr = format(d, 'yyyy-MM-dd');
      const found = mockAvailability.find((a) => a.fecha === dateStr);
      return {
        date: d,
        dateStr,
        ocupados: found?.ocupados ?? 0,
        maxima: found?.maxima ?? 20,
      };
    });
  }, [currentDate]);

  return (
    <div className="glass-card p-4 h-full flex flex-col gap-4">
      <h3 className="font-display font-bold text-foreground">Disponibilidad</h3>

      {/* Stat chips */}
      <div className="flex gap-2">
        <div className="flex-1 rounded-xl bg-[#3DD6C0]/15 px-3 py-2 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <Dog className="w-3.5 h-3.5 text-[#3DD6C0]" />
            <span className="text-lg font-bold text-[#3DD6C0]">{activosAhora}</span>
          </div>
          <p className="text-[10px] text-muted-foreground">activos ahora</p>
        </div>
        <div className="flex-1 rounded-xl bg-[#1AAFE0]/15 px-3 py-2 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#1AAFE0]" />
            <span className="text-lg font-bold text-[#1AAFE0]">{libresHoy}</span>
          </div>
          <p className="text-[10px] text-muted-foreground">libres hoy</p>
        </div>
      </div>

      {/* Day list */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {days.map((day) => {
          const pct = day.ocupados / day.maxima;
          const isFull = pct >= 1;
          const isToday = day.dateStr === todayStr;

          return (
            <div
              key={day.dateStr}
              className={`rounded-xl p-3 transition-colors ${
                isFull ? 'bg-[#EF4444]/10' : isToday ? 'bg-primary/10' : 'bg-muted/30'
              }`}
            >
              <p className={`text-xs font-semibold mb-1.5 capitalize ${isToday ? 'text-primary' : 'text-foreground'}`}>
                {format(day.date, "EEE d MMM", { locale: es })}
              </p>
              {isFull ? (
                <span className="inline-block text-[10px] font-bold bg-[#EF4444] text-white px-2 py-0.5 rounded-full">
                  Lleno
                </span>
              ) : (
                <>
                  <div className="w-full h-2 rounded-full bg-muted/50 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct * 100}%`, backgroundColor: getBarColor(pct) }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {day.ocupados} / {day.maxima} lugares
                  </p>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
