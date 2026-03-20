import { useState, useMemo, useEffect } from 'react';
import { format, addHours } from 'date-fns';
import { es } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Check, AlertTriangle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { mockOwners, mockDogs, mockEmployees } from '@/data/mockData';
import type { AgendaEvent } from '@/pages/Agenda';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (event: AgendaEvent) => void;
  initialStart: Date | null;
}

const serviceTypes = [
  { key: 'guarderia', label: '🌤️ Guardería', hours: 12 },
  { key: 'hotel', label: '🏨 Hotel', hours: 24 },
  { key: 'estetica', label: '✨ Estética', hours: 1 },
] as const;

const serviceColors: Record<string, { bg: string; text: string }> = {
  guarderia: { bg: '#3DD6C0', text: '#06121E' },
  hotel: { bg: '#1AAFE0', text: '#ffffff' },
  estetica: { bg: '#F0BC6E', text: '#06121E' },
};

const mockAvail: Record<string, number> = {
  '2026-03-20': 3, '2026-03-21': 8, '2026-03-22': 20,
  '2026-03-23': 12, '2026-03-24': 5, '2026-03-25': 0, '2026-03-26': 15,
};
const MAX_CAPACITY = 20;

export default function NewReservationModal({ open, onClose, onAdd, initialStart }: Props) {
  const [ownerId, setOwnerId] = useState('');
  const [dogId, setDogId] = useState('');
  const [tipo, setTipo] = useState<'guarderia' | 'hotel' | 'estetica' | ''>('');
  const [startStr, setStartStr] = useState('');
  const [endStr, setEndStr] = useState('');
  const [cuidadorId, setCuidadorId] = useState('');
  const [notas, setNotas] = useState('');

  useEffect(() => {
    if (open) {
      setOwnerId(''); setDogId(''); setTipo(''); setEndStr(''); setCuidadorId(''); setNotas('');
      if (initialStart) {
        setStartStr(format(initialStart, "yyyy-MM-dd'T'HH:mm"));
      } else {
        setStartStr('');
      }
    }
  }, [open, initialStart]);

  // Auto-fill end date
  useEffect(() => {
    if (startStr && tipo) {
      const st = serviceTypes.find((s) => s.key === tipo);
      if (st) {
        const end = addHours(new Date(startStr), st.hours);
        setEndStr(format(end, "yyyy-MM-dd'T'HH:mm"));
      }
    }
  }, [startStr, tipo]);

  const ownerDogs = useMemo(() => {
    if (!ownerId) return [];
    return mockDogs.filter((d) => d.ownerId === ownerId);
  }, [ownerId]);

  const activeCuidadores = mockEmployees.filter((e) => e.status === 'active' && (e.role === 'caretaker' || e.role === 'groomer'));

  const availability = useMemo(() => {
    if (!startStr) return null;
    const dateKey = startStr.split('T')[0];
    const occupied = mockAvail[dateKey] ?? 0;
    const free = MAX_CAPACITY - occupied;
    return free;
  }, [startStr]);

  const isValid = ownerId && dogId && tipo && startStr && endStr;

  const selectedDog = mockDogs.find((d) => d.id === dogId);
  const selectedOwner = mockOwners.find((o) => o.id === ownerId);

  const handleSubmit = () => {
    if (!isValid || !selectedDog || !selectedOwner || !tipo) return;

    const emoji = tipo === 'guarderia' ? '🌤️' : tipo === 'hotel' ? '🏨' : '✨';
    const cuidador = activeCuidadores.find((c) => c.id === cuidadorId);

    const newEvent: AgendaEvent = {
      id: Date.now().toString(),
      title: `${emoji} ${selectedDog.name}`,
      perrihijo: selectedDog.name,
      raza: selectedDog.breed,
      photo: selectedDog.photo,
      start: new Date(startStr),
      end: new Date(endStr),
      tipo,
      padre: `${selectedOwner.firstName} ${selectedOwner.lastName}`,
      padrePhone: selectedOwner.phone,
      cuidador: cuidador ? `${cuidador.firstName} ${cuidador.lastName}` : '',
      notas,
    };

    onAdd(newEvent);
    toast.success(`Reservación creada para ${selectedDog.name}`);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">Nueva Reservación</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Section 1 - Owner & Dog */}
          <div className="space-y-3">
            <Label>Padre/Madre</Label>
            <Select value={ownerId} onValueChange={(v) => { setOwnerId(v); setDogId(''); }}>
              <SelectTrigger><SelectValue placeholder="Seleccionar dueño" /></SelectTrigger>
              <SelectContent>
                {mockOwners.map((o) => (
                  <SelectItem key={o.id} value={o.id}>{o.firstName} {o.lastName}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Label>Perrihijo</Label>
            <Select value={dogId} onValueChange={setDogId} disabled={!ownerId}>
              <SelectTrigger><SelectValue placeholder={ownerId ? 'Seleccionar perrihijo' : 'Primero selecciona un dueño'} /></SelectTrigger>
              <SelectContent>
                {ownerDogs.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name} — {d.breed}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Section 2 - Service */}
          <div className="space-y-3">
            <Label>Tipo de servicio</Label>
            <div className="grid grid-cols-3 gap-2">
              {serviceTypes.map((s) => {
                const colors = serviceColors[s.key];
                const isSelected = tipo === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setTipo(s.key)}
                    className={`p-3 rounded-xl border-2 text-center text-sm font-semibold transition-all ${
                      isSelected ? 'ring-2 ring-offset-2 ring-primary' : 'border-border hover:border-primary/50'
                    }`}
                    style={isSelected ? { backgroundColor: colors.bg, color: colors.text, borderColor: colors.bg } : {}}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Inicio</Label>
                <Input type="datetime-local" value={startStr} onChange={(e) => setStartStr(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Fin</Label>
                <Input type="datetime-local" value={endStr} onChange={(e) => setEndStr(e.target.value)} />
              </div>
            </div>

            {/* Availability chip */}
            {availability !== null && (
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                availability <= 0
                  ? 'bg-[#EF4444]/15 text-[#EF4444]'
                  : availability <= 3
                  ? 'bg-[#F0BC6E]/15 text-[#F0BC6E]'
                  : 'bg-[#3DD6C0]/15 text-[#3DD6C0]'
              }`}>
                {availability <= 0 ? (
                  <><XCircle className="w-3 h-3" /> Sin disponibilidad</>
                ) : availability <= 3 ? (
                  <><AlertTriangle className="w-3 h-3" /> Solo {availability} lugar(es)</>
                ) : (
                  <><Check className="w-3 h-3" /> {availability} lugares disponibles</>
                )}
              </div>
            )}
          </div>

          {/* Section 3 - Assignment */}
          <div className="space-y-3">
            <Label>Cuidador asignado (opcional)</Label>
            <Select value={cuidadorId} onValueChange={setCuidadorId}>
              <SelectTrigger><SelectValue placeholder="Sin asignar" /></SelectTrigger>
              <SelectContent>
                {activeCuidadores.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.firstName} {c.lastName} — {c.role}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Label>Notas especiales (opcional)</Label>
            <Textarea value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Alergias, medicamentos, instrucciones..." rows={3} />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button variant="gradient" className="flex-1" disabled={!isValid} onClick={handleSubmit}>
              Confirmar Reservación
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
