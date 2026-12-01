// Formas de pago que se registran en la ficha del cliente (campo `metodoPago`)
export const PAYMENT_METHODS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia' },
]

export const paymentLabel = (value) =>
  PAYMENT_METHODS.find(m => m.value === value)?.label || ''
