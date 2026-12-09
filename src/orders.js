import { useSyncExternalStore } from 'react'
import { EVENTS, PRICE } from './data.js'

// Pedidos solo en memoria (se pierden al recargar la página).
const day = (d, h = 10) => new Date(2026, 11, d, h, 15)
const mk = (id, name, email, whatsapp, eventId, nums, date, status, extra = {}) => ({
  id, name, email, whatsapp, eventId,
  photoIds: nums.map((n) => `${eventId}-${n}`),
  total: nums.length * PRICE, date, status, reason: '', approvedAt: null, ...extra,
})

let orders = [
  mk(1006, 'Marina Fernández', 'marina.f@ejemplo.com', '+54 9 11 5555-0101', 'e489', [1, 2, 5], day(8, 18), 'Pendiente'),
  mk(1005, 'Julián Acosta', 'julian.a@ejemplo.com', '+54 9 11 5555-0102', 'e969', [3, 4], day(8, 9), 'Pendiente'),
  mk(1004, 'Carolina Paz', 'caro.paz@ejemplo.com', '+54 9 11 5555-0103', 'e489', [7, 8, 9, 10], day(7, 20), 'Aprobado', { approvedAt: Date.now() - 3600e3 * 5 }),
  mk(1003, 'Esteban Ríos', 'esteban.r@ejemplo.com', '+54 9 11 5555-0104', 'e969', [12], day(6, 12), 'Rechazado', { reason: 'El comprobante no coincide con el monto.' }),
  mk(1002, 'Lucía Benítez', 'lucia.b@ejemplo.com', '+54 9 11 5555-0105', 'e489', [2, 3], day(5, 16), 'Aprobado', { approvedAt: Date.now() - 3600e3 * 30 }),
  mk(1001, 'Diego Molina', 'diego.m@ejemplo.com', '+54 9 11 5555-0106', 'e969', [1, 6, 11], day(4, 11), 'Pendiente'),
]
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export const useOrders = () =>
  useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => orders)

export function addOrder({ name, email, whatsapp, eventId, photoIds, fileName }) {
  const id = Math.max(...orders.map((o) => o.id)) + 1
  orders = [{ id, name, email, whatsapp, eventId, photoIds, total: photoIds.length * PRICE, date: new Date(), status: 'Pendiente', reason: '', approvedAt: null, fileName }, ...orders]
  emit()
}

export function updateOrder(id, patch) {
  orders = orders.map((o) => (o.id === id ? { ...o, ...patch } : o))
  emit()
}

export const eventName = (id) => EVENTS.find((e) => e.id === id)?.name ?? ''
export const fmtDate = (d) => d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })
