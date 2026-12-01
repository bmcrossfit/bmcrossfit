import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ClientContext } from '../../context/ClientContext'
import { FaChevronDown, FaCheck } from 'react-icons/fa'
import './StatusSelect.css'

const STATUS_OPTIONS = [
  { value: 'todos', label: 'Todos los estados', tone: 'all' },
  { value: 'activos', label: 'Activos', tone: 'active' },
  { value: 'por-vencer', label: 'Por vencer', tone: 'warning' },
  { value: 'vencidos', label: 'Vencidos', tone: 'expired' },
]

// Desplegable accesible (patrón listbox) para filtrar clientes por estado
const StatusSelect = ({
  value,
  onChange,
  options = STATUS_OPTIONS,
  getCounts,
  ariaLabel = 'Estado',
  idPrefix = 'status',
}) => {
  const OPTIONS = options
  const { clients, getEstadoSuscripcion } = useContext(ClientContext)
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  const counts = useMemo(() => {
    if (getCounts) return getCounts(clients)
    const c = { todos: clients.length, activos: 0, 'por-vencer': 0, vencidos: 0 }
    clients.forEach(cl => {
      const estado = getEstadoSuscripcion(cl.fechaFin)
      if (estado === 'normal') c.activos++
      else if (estado === 'por-vencer') c['por-vencer']++
      else if (estado === 'vencido') c.vencidos++
    })
    return c
  }, [clients, getEstadoSuscripcion, getCounts])

  const selected = OPTIONS.find(o => o.value === value) || OPTIONS[0]

  // Cerrar al hacer click afuera
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const openMenu = () => {
    setHighlight(OPTIONS.findIndex(o => o.value === selected.value))
    setOpen(true)
  }

  const choose = (option) => {
    onChange?.(option.value)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight(h => (h + 1) % OPTIONS.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight(h => (h - 1 + OPTIONS.length) % OPTIONS.length)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setHighlight(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setHighlight(OPTIONS.length - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choose(OPTIONS[highlight])
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div className={`status-select ${open ? 'open' : ''}`} ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="status-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${idPrefix}-select-list`}
        aria-activedescendant={open ? `${idPrefix}-opt-${OPTIONS[highlight].value}` : undefined}
        aria-label={`Filtrar por ${ariaLabel.toLowerCase()}: ${selected.label}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span className={`status-dot tone-${selected.tone}`} aria-hidden="true" />
        <span className="status-select-label">{selected.label}</span>
        <span className="status-count">{counts[selected.value]}</span>
        <FaChevronDown className="status-chevron" aria-hidden="true" />
      </button>

      {open && (
        <ul id={`${idPrefix}-select-list`} className="status-select-menu" role="listbox" aria-label={ariaLabel}>
          {OPTIONS.map((o, i) => {
            const isSelected = o.value === selected.value
            return (
              <li
                key={o.value}
                id={`${idPrefix}-opt-${o.value}`}
                role="option"
                aria-selected={isSelected}
                className={`status-option ${i === highlight ? 'highlight' : ''} ${isSelected ? 'selected' : ''}`}
                onMouseEnter={() => setHighlight(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
              >
                <span className={`status-dot tone-${o.tone}`} aria-hidden="true" />
                <span className="status-option-label">{o.label}</span>
                <span className="status-count">{counts[o.value]}</span>
                <FaCheck className="status-check" aria-hidden="true" />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default StatusSelect
