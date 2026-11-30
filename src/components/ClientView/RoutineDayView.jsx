import { DAYS, isBlock, methodologyOf, blockTitle, emomMinutes } from '../../context/routineConstants'
import { splitPeso, isProgressive } from '../Routines/utils'
import { FaStopwatch, FaMoon, FaWeightHanging, FaRedo, FaHourglassHalf, FaPause } from 'react-icons/fa'

// Peso para mostrar: "20 kg" o, si es progresivo, cada valor con su etiqueta
const PesoView = ({ peso, labelFor }) => {
  if (!peso) return null
  if (!isProgressive(peso)) {
    return <span className="cv-chip"><FaWeightHanging /> {peso} kg</span>
  }
  const values = splitPeso(peso)
  return (
    <span className="cv-chip cv-chip-prog" title="Peso progresivo">
      <FaWeightHanging />
      {values.map((v, i) => (
        <span key={i} className="cv-prog-step">
          <small>{labelFor(i)}</small> {v || '—'}
        </span>
      ))}
      <span>kg</span>
    </span>
  )
}

const ExerciseView = ({ item, index }) => {
  const reps = [item.series && `${item.series} series`, item.repeticiones && `${item.repeticiones} reps`].filter(Boolean).join(' × ')
  return (
    <li className="cv-item">
      <span className="cv-num">{index + 1}</span>
      <div className="cv-item-body">
        <strong className="cv-item-name">{item.nombre}</strong>
        <div className="cv-chips">
          {reps && <span className="cv-chip"><FaRedo /> {reps}</span>}
          <PesoView peso={item.peso} labelFor={(i) => `S${i + 1}`} />
          {item.tiempo && <span className="cv-chip"><FaHourglassHalf /> {item.tiempo}</span>}
          {item.descanso && <span className="cv-chip"><FaPause /> Descanso {item.descanso}</span>}
        </div>
      </div>
    </li>
  )
}

const BlockView = ({ block, index }) => {
  const method = methodologyOf(block)
  const isEmom = method.key === 'EMOM'
  const ejercicios = block.ejercicios || []
  const params = [
    block.duracion && (method.key === 'For Time' ? `Time cap ${block.duracion} min` : `${block.duracion} min`),
    block.rondas && `${block.rondas} rondas`,
    block.trabajo && `Trabajo ${block.trabajo}`,
    block.descanso && (method.key === 'Circuito' ? `Descanso entre rondas ${block.descanso}` : `Descanso ${block.descanso}`),
  ].filter(Boolean)

  return (
    <li className="cv-item cv-block">
      <span className="cv-num">{index + 1}</span>
      <div className="cv-item-body">
        <div className="cv-block-head">
          <span className="cv-badge"><FaStopwatch /> {method.key === 'Personalizada' ? 'Bloque' : method.key}</span>
          <strong className="cv-item-name">{blockTitle(block)}</strong>
        </div>
        {params.length > 0 && (
          <div className="cv-chips">
            {params.map(p => <span key={p} className="cv-chip">{p}</span>)}
          </div>
        )}
        {block.descripcion && <p className="cv-desc">{block.descripcion}</p>}

        <ol className="cv-block-ex">
          {ejercicios.map((e, i) => {
            const mins = isEmom ? emomMinutes(i, ejercicios.length, block.duracion) : []
            return (
              <li key={i}>
                <div className="cv-block-ex-name">
                  <strong>{e.nombre}</strong>
                  {mins.length > 0 && <span className="cv-tag">Min {mins.join(' · ')}</span>}
                </div>
                <div className="cv-chips">
                  {e.repeticiones && <span className="cv-chip"><FaRedo /> {e.repeticiones} reps</span>}
                  <PesoView peso={e.peso} labelFor={(k) => (isEmom && mins[k] ? `M${mins[k]}` : `R${k + 1}`)} />
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </li>
  )
}

const RoutineDayView = ({ dias, day }) => {
  const items = dias?.[day] || []
  const label = DAYS.find(d => d.key === day)?.label

  if (items.length === 0) {
    return (
      <div className="cv-rest">
        <FaMoon />
        <p>{label}: día de descanso</p>
        <span>Recuperarse también es parte del entrenamiento.</span>
      </div>
    )
  }

  return (
    <ol className="cv-list">
      {items.map((item, i) => (isBlock(item)
        ? <BlockView key={i} block={item} index={i} />
        : <ExerciseView key={i} item={item} index={i} />))}
    </ol>
  )
}

export default RoutineDayView
