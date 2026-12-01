import { FaMoneyBillWave, FaExchangeAlt } from 'react-icons/fa'
import { PAYMENT_METHODS, paymentLabel } from './paymentMethods'
import './PaymentMethod.css'

const ICONS = { efectivo: FaMoneyBillWave, transferencia: FaExchangeAlt }

// Selector de dos botones. Tocar la opción elegida la desmarca (el campo es opcional).
export const PaymentSelect = ({ value, onChange, disabled, labelledBy }) => (
  <div className="pay-options" role="radiogroup" aria-labelledby={labelledBy}>
    {PAYMENT_METHODS.map(({ value: v, label }) => {
      const Icon = ICONS[v]
      const selected = value === v
      return (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={selected}
          className={`pay-option pay-${v} ${selected ? 'selected' : ''}`}
          onClick={() => onChange(selected ? '' : v)}
          disabled={disabled}
        >
          <Icon aria-hidden="true" />
          {label}
        </button>
      )
    })}
  </div>
)

// Etiqueta para la tabla
export const PaymentBadge = ({ value }) => {
  const label = paymentLabel(value)
  if (!label) return <span className="pay-empty">—</span>
  const Icon = ICONS[value]
  return (
    <span className={`pay-badge pay-${value}`}>
      <Icon aria-hidden="true" />
      {label}
    </span>
  )
}
