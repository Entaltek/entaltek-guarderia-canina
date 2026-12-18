import { useSyncExternalStore } from 'react';
import { CheckIn } from '@/types';
import { mockCheckIns, mockAttendanceHistory } from './mockData';

// Almacén local de asistencia. Mientras no exista backend, guarda las entradas
// y salidas en este navegador (localStorage) para que sobrevivan a una recarga.
// Si el almacenamiento no está disponible, funciona solo en memoria.
const KEY = 'perromies:asistencia:v1';

type Listener = () => void;
const listeners = new Set<Listener>();

function revive(list: CheckIn[]): CheckIn[] {
  return list.map((c) => ({
    ...c,
    checkInTime: new Date(c.checkInTime),
    checkOutTime: c.checkOutTime ? new Date(c.checkOutTime) : undefined,
    expectedCheckOut: c.expectedCheckOut ? new Date(c.expectedCheckOut) : undefined,
  }));
}

function seed(): CheckIn[] {
  const seen = new Set<string>();
  return [...mockCheckIns, ...mockAttendanceHistory].filter((c) => {
    if (seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });
}

function load(): CheckIn[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return revive(parsed);
    }
  } catch {
    /* sin almacenamiento: se usa la semilla */
  }
  return seed();
}

let state: CheckIn[] = load();

function commit(next: CheckIn[]) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* se conserva en memoria */
  }
  listeners.forEach((l) => l());
}

export const attendanceStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => state,
  checkIn(entry: Omit<CheckIn, 'id' | 'status' | 'checkInTime'> & { checkInTime?: Date }): CheckIn | null {
    if (state.some((c) => c.dogId === entry.dogId && c.status === 'active')) return null;
    const created: CheckIn = {
      ...entry,
      id: `ci-${Date.now()}`,
      status: 'active',
      checkInTime: entry.checkInTime ?? new Date(),
    };
    commit([created, ...state]);
    return created;
  },
  checkOut(id: string): CheckIn | null {
    const found = state.find((c) => c.id === id && c.status === 'active');
    if (!found) return null;
    const done: CheckIn = { ...found, status: 'completed', checkOutTime: new Date() };
    commit(state.map((c) => (c.id === id ? done : c)));
    return done;
  },
  /** Devuelve false si el perro ya tiene otra entrada activa. */
  undoCheckOut(id: string): boolean {
    const target = state.find((c) => c.id === id);
    if (!target || state.some((c) => c.dogId === target.dogId && c.status === 'active')) return false;
    commit(state.map((c) => (c.id === id ? { ...c, status: 'active', checkOutTime: undefined } : c)));
    return true;
  },
  reset() {
    commit(seed());
  },
};

export function useAttendance() {
  return useSyncExternalStore(attendanceStore.subscribe, attendanceStore.getSnapshot);
}
