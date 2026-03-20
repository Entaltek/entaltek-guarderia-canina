import { motion } from 'framer-motion';
import { X, Phone, Clock, User, Edit, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format, isBefore, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';
import type { AgendaEvent } from '@/pages/Agenda';

const serviceLabels: Record<string, string> = {
  guarderia: '🌤️ Guardería',
  hotel: '🏨 Hotel',
  estetica: '✨ Estética',
};

const serviceColors: Record<string, string> = {
  guarderia: '#3DD6C0',
  hotel: '#1AAFE0',
  estetica: '#F0BC6E',
};

function getStatus(event: AgendaEvent) {
  const now = new Date();
  if (isBefore(now, event.start)) return { label: 'Reservación', color: 'bg-[#1AAFE0]' };
  if (isAfter(now, event.end)) return { label: 'Completado', color: 'bg-muted' };
  return { label: 'Activo', color: 'bg-[#3DD6C0]' };
}

interface Props {
  event: AgendaEvent;
  onClose: () => void;
}

export default function EventDetailPanel({ event, onClose }: Props) {
  const status = getStatus(event);
  const isActive = status.label === 'Activo';

  return (
    <>
      {/* Backdrop for mobile */}
      <div className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={onClose} />

      {/* Panel - side on desktop, bottom sheet on mobile */}
      <motion.div
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 300, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="fixed right-0 top-0 h-full w-[340px] z-50 glass-card rounded-l-2xl p-5 flex flex-col gap-4 overflow-y-auto
          max-lg:top-auto max-lg:bottom-0 max-lg:left-0 max-lg:right-0 max-lg:w-full max-lg:h-auto max-lg:max-h-[80vh] max-lg:rounded-t-2xl max-lg:rounded-l-none"
      >
        {/* Close */}
        <div className="flex items-center justify-between">
          <Badge className={`${status.color} text-white text-xs`}>{status.label}</Badge>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Avatar + name */}
        <div className="flex items-center gap-3">
          {event.photo ? (
            <img src={event.photo} alt={event.perrihijo} className="w-14 h-14 rounded-full object-cover border-2 border-border" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-xl font-bold text-primary">
              {event.perrihijo[0]}
            </div>
          )}
          <div>
            <h3 className="font-display font-bold text-lg text-foreground">{event.perrihijo}</h3>
            {event.raza && <p className="text-xs text-muted-foreground">{event.raza}</p>}
          </div>
        </div>

        {/* Service badge */}
        <div
          className="inline-flex self-start px-3 py-1 rounded-full text-sm font-semibold"
          style={{ backgroundColor: serviceColors[event.tipo] || '#4A6080', color: event.tipo === 'hotel' ? '#fff' : '#06121E' }}
        >
          {serviceLabels[event.tipo] || event.tipo}
        </div>

        {/* Owner */}
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1"><User className="w-3 h-3" /> Dueño</p>
          <p className="text-sm font-medium text-foreground">{event.padre}</p>
          {event.padrePhone && (
            <a href={`tel:${event.padrePhone}`} className="text-xs text-primary flex items-center gap-1 hover:underline">
              <Phone className="w-3 h-3" /> {event.padrePhone}
            </a>
          )}
        </div>

        {/* Caretaker */}
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Cuidador</p>
          <p className={`text-sm font-medium ${event.cuidador ? 'text-foreground' : 'text-muted-foreground'}`}>
            {event.cuidador || 'Sin asignar'}
          </p>
        </div>

        {/* Times */}
        <div className="flex gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> Entrada</p>
            <p className="text-sm font-medium text-foreground">{format(event.start, "d MMM, h:mm a", { locale: es })}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Salida est.</p>
            <p className="text-sm font-medium text-foreground">{format(event.end, "d MMM, h:mm a", { locale: es })}</p>
          </div>
        </div>

        {/* Notes */}
        {event.notas && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Notas</p>
            <p className="text-sm text-foreground bg-muted/30 rounded-lg p-2">{event.notas}</p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto flex gap-2 pt-4">
          {isActive && (
            <Button variant="outline" className="flex-1 gap-1.5">
              <LogOut className="w-4 h-4" /> Registrar Salida
            </Button>
          )}
          <Button variant="ghost" className="flex-1 gap-1.5">
            <Edit className="w-4 h-4" /> Editar
          </Button>
        </div>
      </motion.div>
    </>
  );
}
