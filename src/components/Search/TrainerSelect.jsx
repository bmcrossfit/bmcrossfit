import StatusSelect from './StatusSelect'
import { TRAINERS } from '../PaymentMethod/trainers'

export const SIN_TRAINER = 'sin-asignar'

const OPTIONS = [
  { value: 'todos', label: 'Todos los trainers', tone: 'all' },
  ...TRAINERS.map(t => ({ value: t, label: t, tone: 'active' })),
  { value: SIN_TRAINER, label: 'Sin asignar', tone: 'warning' },
]

const getCounts = (clients) => {
  const c = { todos: clients.length, [SIN_TRAINER]: 0 }
  TRAINERS.forEach(t => { c[t] = 0 })
  clients.forEach(cl => {
    if (!cl.entrenador) c[SIN_TRAINER]++
    else if (c[cl.entrenador] !== undefined) c[cl.entrenador]++
  })
  return c
}

const TrainerSelect = ({ value, onChange }) => (
  <StatusSelect
    value={value}
    onChange={onChange}
    options={OPTIONS}
    getCounts={getCounts}
    ariaLabel="Personal trainer"
    idPrefix="trainer"
  />
)

export default TrainerSelect
