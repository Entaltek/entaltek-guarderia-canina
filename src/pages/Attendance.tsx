import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { mockDogs, mockOwners } from '@/data/mockData';
import { attendanceStore, useAttendance } from '@/data/attendanceStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { QuickCheckInModal } from '@/components/dashboard/QuickCheckInModal';
import { DogDetailModal } from '@/components/dogs/DogDetailModal';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, LogOut, Clock, CalendarCheck, UserCheck, History } from 'lucide-react';
import { toast } from 'sonner';
import { usePagination } from '@/hooks/usePagination';
import { PaginationControls } from '@/components/common/PaginationControls';
import { Dog, CheckIn } from '@/types';

export default function Attendance() {
  const [selectedDog, setSelectedDog] = useState<Dog | null>(null);
  const [dogModalOpen, setDogModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('active');

  const all = useAttendance();
  const activeCheckIns = all
    .filter((c) => c.status === 'active')
    .sort((a, b) => +new Date(b.checkInTime) - +new Date(a.checkInTime));
  const historyCheckIns = all
    .filter((c) => c.status === 'completed')
    .sort((a, b) => +new Date(b.checkOutTime ?? b.checkInTime) - +new Date(a.checkOutTime ?? a.checkInTime));
  const CAPACITY = 20;
  const when = (d: Date | string) => format(new Date(d), isToday(new Date(d)) ? "'hoy' HH:mm" : 'dd/MM HH:mm');

  const {
    currentItems: currentActiveItems,
    currentPage: activeCurrentPage,
    totalPages: activeTotalPages,
    goToPage: goToActivePage,
  } = usePagination({
    items: activeCheckIns,
    itemsPerPage: 10,
  });

  const {
    currentItems: currentHistoryItems,
    currentPage: historyCurrentPage,
    totalPages: historyTotalPages,
    goToPage: goToHistoryPage,
  } = usePagination({
    items: historyCheckIns,
    itemsPerPage: 10,
  });

  const handleCheckOut = (checkIn: CheckIn) => {
    const done = attendanceStore.checkOut(checkIn.id);
    if (!done) return;
    toast.success(`Salida de ${checkIn.dogName} registrada`, {
      description: `A las ${format(done.checkOutTime as Date, 'HH:mm')} · pasó al historial`,
      action: {
        label: 'Deshacer',
        onClick: () => {
          if (!attendanceStore.undoCheckOut(checkIn.id)) {
            toast.error(`No se puede deshacer: ${checkIn.dogName} ya tiene una entrada nueva.`);
          }
        },
      },
    });
  };

  const dogAvatar = (checkIn: CheckIn, size = 'w-10 h-10') => {
    const dog = mockDogs.find((d) => d.id === checkIn.dogId);
    return (
      <div className={`${size} rounded-xl overflow-hidden bg-muted flex-shrink-0`}>
        {dog?.photo ? (
          <img src={dog.photo} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full gradient-warm flex items-center justify-center text-sm font-bold text-primary-foreground">
            {checkIn.dogName.charAt(0)}
          </div>
        )}
      </div>
    );
  };

  // Tarjeta para celular: la acción principal (salida) siempre visible.
  const renderCheckInCard = (checkIn: CheckIn, showCheckOut = true) => {
    const dog = mockDogs.find((d) => d.id === checkIn.dogId);
    return (
      <li key={checkIn.id} className="glass-card p-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex-1 min-w-0 flex items-center gap-3 text-left"
            onClick={() => handleRowClick(checkIn.dogId)}
            aria-label={`Ver ficha de ${checkIn.dogName}`}
          >
            {dogAvatar(checkIn, 'w-12 h-12')}
            <span className="flex-1 min-w-0">
              <span className="block font-semibold text-foreground">{checkIn.dogName}</span>
              <span className="block text-xs text-muted-foreground truncate">
                {dog?.breed} · {checkIn.ownerName}
              </span>
            </span>
          </button>
          <Badge variant={checkIn.serviceType === 'hotel' ? 'default' : 'secondary'}>
            {checkIn.serviceType === 'hotel' ? 'Hotel' : 'Guardería'}
          </Badge>
        </div>
        <dl className="grid grid-cols-3 gap-2 mt-3 text-xs">
          <div><dt className="text-muted-foreground">Entrada</dt><dd className="font-semibold">{format(new Date(checkIn.checkInTime), 'dd/MM HH:mm')}</dd></div>
          <div><dt className="text-muted-foreground">{checkIn.checkOutTime ? 'Salida' : 'Salida est.'}</dt><dd className="font-semibold">{checkIn.checkOutTime ? format(new Date(checkIn.checkOutTime), 'dd/MM HH:mm') : checkIn.expectedCheckOut ? when(checkIn.expectedCheckOut) : '—'}</dd></div>
          <div><dt className="text-muted-foreground">Cuidador</dt><dd className="font-semibold truncate">{checkIn.caretakerName ?? 'Sin asignar'}</dd></div>
        </dl>
        {showCheckOut && (
          <Button variant="outline" className="w-full mt-3 gap-2 h-11" onClick={() => handleCheckOut(checkIn)}>
            <LogOut className="h-4 w-4" />
            Registrar salida
          </Button>
        )}
      </li>
    );
  };

  const handleRowClick = (dogId: string) => {
    const dog = mockDogs.find((d) => d.id === dogId);
    if (dog) {
      setSelectedDog(dog);
      setDogModalOpen(true);
    }
  };

  const getDogOwner = (dog: Dog) => {
    return mockOwners.find((owner) => owner.id === dog.ownerId) || null;
  };

  const renderCheckInRow = (checkIn: CheckIn, showCheckOut = true) => {
    const dog = mockDogs.find((d) => d.id === checkIn.dogId);
    return (
      <TableRow
        key={checkIn.id}
        className="animate-fade-in cursor-pointer hover:bg-muted/50"
        onClick={() => handleRowClick(checkIn.dogId)}
      >
        <TableCell>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-muted flex-shrink-0">
              {dog?.photo ? (
                <img
                  src={dog.photo}
                  alt={checkIn.dogName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full gradient-warm flex items-center justify-center text-sm font-bold text-primary-foreground">
                  {checkIn.dogName.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <div className="font-semibold">{checkIn.dogName}</div>
              <div className="text-xs text-muted-foreground">
                {dog?.breed}
              </div>
            </div>
          </div>
        </TableCell>
        <TableCell>{checkIn.ownerName}</TableCell>
        <TableCell>
          {checkIn.caretakerName ? (
            <div className="flex items-center gap-1 text-sm">
              <UserCheck className="h-3 w-3 text-primary" />
              <span>{checkIn.caretakerName}</span>
            </div>
          ) : (
            <span className="text-muted-foreground text-sm">Sin asignar</span>
          )}
        </TableCell>
        <TableCell>
          <Badge
            variant={checkIn.serviceType === 'hotel' ? 'default' : 'secondary'}
          >
            {checkIn.serviceType === 'hotel' ? '🏨 Hotel' : '☀️ Guardería'}
          </Badge>
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-1 text-sm">
            <Clock className="h-3 w-3" />
            {format(new Date(checkIn.checkInTime), 'dd/MM HH:mm')}
          </div>
        </TableCell>
        <TableCell>
          {checkIn.checkOutTime ? (
            <div className="flex items-center gap-1 text-sm text-success">
              <CalendarCheck className="h-3 w-3" />
              {format(new Date(checkIn.checkOutTime), 'dd/MM HH:mm')}
            </div>
          ) : checkIn.expectedCheckOut ? (
            <div className="flex items-center gap-1 text-sm">
              <CalendarCheck className="h-3 w-3" />
              {when(checkIn.expectedCheckOut)}
            </div>
          ) : (
            <span className="text-muted-foreground text-sm">-</span>
          )}
        </TableCell>
        {showCheckOut && (
          <TableCell className="text-right">
            <Button
              variant="outline"
              size="sm"
              className="gap-1"
              onClick={(e) => {
                e.stopPropagation();
                handleCheckOut(checkIn);
              }}
            >
              <LogOut className="h-3 w-3" />
              Registrar salida
            </Button>
          </TableCell>
        )}
      </TableRow>
    );
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground">
              Asistencia de Hoy
            </h2>
            <p className="text-muted-foreground">
              {format(new Date(), "EEEE, d 'de' MMMM", { locale: es })}
            </p>
          </div>
          <QuickCheckInModal>
            <Button variant="gradient" className="gap-2">
              <Plus className="h-4 w-4" />
              Registrar entrada
            </Button>
          </QuickCheckInModal>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="glass-card p-4 text-center">
            <div className="text-3xl font-display font-bold text-foreground">
              {activeCheckIns.length}
            </div>
            <div className="text-sm text-muted-foreground">Activos ahora</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-3xl font-display font-bold text-success">
              {activeCheckIns.filter((c) => c.serviceType === 'daycare').length}
            </div>
            <div className="text-sm text-muted-foreground">Guardería</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-3xl font-display font-bold text-primary">
              {activeCheckIns.filter((c) => c.serviceType === 'hotel').length}
            </div>
            <div className="text-sm text-muted-foreground">Hotel</div>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-3xl font-display font-bold text-foreground">
              {CAPACITY - activeCheckIns.length}
            </div>
            <div className="text-sm text-muted-foreground">Lugares libres de {CAPACITY}</div>
          </div>
        </div>

        {/* Tabs for Active vs History */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="active" className="gap-2">
              <CalendarCheck className="h-4 w-4" />
              Activos ({activeCheckIns.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              Historial
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-4">
            {activeCheckIns.length === 0 && (
              <p className="glass-card p-6 text-center text-muted-foreground">
                No hay perrihijos en la guardería. Usa “Registrar entrada”.
              </p>
            )}
            <ul className="md:hidden space-y-3" aria-label="Perrihijos activos">
              {currentActiveItems.map((checkIn) => renderCheckInCard(checkIn, true))}
            </ul>
            <div className={`glass-card overflow-hidden hidden ${activeCheckIns.length ? 'md:block' : ''}`}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Perrihijo</TableHead>
                    <TableHead>Dueño</TableHead>
                    <TableHead>Cuidador</TableHead>
                    <TableHead>Servicio</TableHead>
                    <TableHead>Entrada</TableHead>
                    <TableHead>Salida Est.</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentActiveItems.map((checkIn) => renderCheckInRow(checkIn, true))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4">
              <PaginationControls
                currentPage={activeCurrentPage}
                totalPages={activeTotalPages}
                onPageChange={goToActivePage}
              />
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <div className="flex justify-end mb-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (window.confirm('¿Reiniciar los datos de demostración? Se perderán las entradas y salidas registradas en este navegador.')) {
                    attendanceStore.reset();
                    toast.success('Datos de demostración reiniciados');
                  }
                }}
              >
                Reiniciar datos de demostración
              </Button>
            </div>
            <ul className="md:hidden space-y-3" aria-label="Historial de asistencia">
              {currentHistoryItems.map((checkIn) => renderCheckInCard(checkIn, false))}
            </ul>
            <div className="glass-card overflow-hidden hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Perrihijo</TableHead>
                    <TableHead>Dueño</TableHead>
                    <TableHead>Cuidador</TableHead>
                    <TableHead>Servicio</TableHead>
                    <TableHead>Entrada</TableHead>
                    <TableHead>Salida</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentHistoryItems.map((checkIn) => renderCheckInRow(checkIn, false))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4">
              <PaginationControls
                currentPage={historyCurrentPage}
                totalPages={historyTotalPages}
                onPageChange={goToHistoryPage}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dog Detail Modal */}
      <DogDetailModal
        dog={selectedDog}
        owner={selectedDog ? getDogOwner(selectedDog) : null}
        open={dogModalOpen}
        onOpenChange={setDogModalOpen}
      />
    </MainLayout>
  );
}
