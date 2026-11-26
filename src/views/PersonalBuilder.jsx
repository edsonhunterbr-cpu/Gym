import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { exerciseNameFor } from '../lib/i18n.js'
import { CATALOGUE, EXIDX, searchExercises } from '../lib/exercises.js'
import { copyText } from '../lib/clipboard.js'
import { Button, Row, SearchField, Section, Switch, TextField } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import {
  WEEK_DAYS_PT,
  applyPersonalPlan,
  decodePersonalInvite,
  decodePersonalPlan,
  encodePersonalPlan,
  whatsappShareUrl,
} from '../lib/personal-trainer.js'

const POPULAR_QUERIES = [
  { label: 'Peito', q: 'chest press' },
  { label: 'Costas', q: 'lat pulldown' },
  { label: 'Pernas', q: 'squat leg' },
  { label: 'Ombros', q: 'shoulder press' },
  { label: 'Bíceps', q: 'bicep curl' },
  { label: 'Tríceps', q: 'tricep' },
]

function makeEmptyRoutine (idx) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const letter = letters[idx % letters.length] || String(idx + 1)
  return {
    id: `pr_${Date.now()}_${idx}`,
    name: `Treino ${letter}`,
    days: idx === 0 ? [1, 3, 5] : idx === 1 ? [2, 4] : [],
    ex: [],
  }
}

export default function PersonalBuilder () {
  const nav = useNavigate()
  const loc = useLocation()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)

  const params = useMemo(() => new URLSearchParams(loc.search), [loc.search])
  const invite = useMemo(() => decodePersonalInvite(params.get('invite')), [params])
  const isLocal = params.get('mode') === 'local' || (!invite && !!user)

  const [trainerName, setTrainerName] = useState(
    () => invite?.trainerName || S?.personalTrainer?.name || ''
  )
  const [note, setNote] = useState('')
  const [replaceWeek, setReplaceWeek] = useState(true)
  const [routines, setRoutines] = useState(() => [makeEmptyRoutine(0)])
  const [activeIdx, setActiveIdx] = useState(0)
  const [query, setQuery] = useState('')
  const [generated, setGenerated] = useState(null)

  const activeRoutine = routines[activeIdx] || routines[0]
  const validExercisesCount = routines.reduce((sum, r) => sum + r.ex.length, 0)

  const searchHits = useMemo(() => {
    const q = query.trim()
    const list = q ? searchExercises(CATALOGUE, q) : CATALOGUE.slice(0, 24)
    return list.slice(0, 12)
  }, [query])

  const patchActiveRoutine = fn => {
    setGenerated(null)
    setRoutines(prev => prev.map((r, i) => (i === activeIdx ? fn(r) : r)))
  }

  const toggleDay = dayNum => {
    patchActiveRoutine(r => {
      const has = r.days.includes(dayNum)
      return {
        ...r,
        days: has ? r.days.filter(d => d !== dayNum) : [...r.days, dayNum],
      }
    })
  }

  const addExercise = exObj => {
    patchActiveRoutine(r => ({
      ...r,
      ex: [
        ...r.ex,
        {
          id: exObj.id,
          sets: 3,
          reps: '10-12',
          rest: 90,
          note: '',
        },
      ],
    }))
    toast(`${exerciseNameFor(exObj)} adicionado`)
  }

  const updateEx = (exIndex, field, value) => {
    patchActiveRoutine(r => ({
      ...r,
      ex: r.ex.map((item, i) => (i === exIndex ? { ...item, [field]: value } : item)),
    }))
  }

  const removeEx = exIndex => {
    patchActiveRoutine(r => ({
      ...r,
      ex: r.ex.filter((_, i) => i !== exIndex),
    }))
  }

  const moveEx = (exIndex, dir) => {
    const target = exIndex + dir
    if (target < 0 || target >= activeRoutine.ex.length) return
    patchActiveRoutine(r => {
      const copy = [...r.ex]
      const [moved] = copy.splice(exIndex, 1)
      copy.splice(target, 0, moved)
      return { ...r, ex: copy }
    })
  }

  const addRoutineTab = () => {
    setGenerated(null)
    setRoutines(prev => {
      const next = [...prev, makeEmptyRoutine(prev.length)]
      setActiveIdx(next.length - 1)
      return next
    })
  }

  const removeRoutineTab = idx => {
    if (routines.length <= 1) return
    setGenerated(null)
    setRoutines(prev => prev.filter((_, i) => i !== idx))
    setActiveIdx(curr => (curr >= routines.length - 1 ? Math.max(0, routines.length - 2) : curr))
  }

  const buildPlanPayload = () => ({
    trainerName: trainerName.trim() || 'Personal Trainer',
    note: note.trim(),
    replaceWeek,
    routines: routines.filter(r => r.ex.length > 0),
  })

  const handleSaveLocal = () => {
    if (!validExercisesCount) {
      toast('Adicione ao menos 1 exercício antes de salvar.')
      return
    }
    const plan = buildPlanPayload()
    const res = applyPersonalPlan(update, plan)
    if (!res.routineCount) {
      toast('Não foi possível salvar o treino.')
      return
    }
    toast(`Treino montado (${res.routineCount} ficha(s), ${res.exerciseCount} exercício(s))!`)
    nav('/plan')
  }

  const handleGenerateShare = () => {
    if (!validExercisesCount) {
      toast('Adicione ao menos 1 exercício antes de enviar para o aluno.')
      return
    }
    const plan = buildPlanPayload()
    const encoded = encodePersonalPlan(plan)
    setGenerated({ ...encoded, plan })
    toast('Link do treino pronto para enviar!')
  }

  const shareMessage = generated
    ? `Olá${invite?.studentName ? ` ${invite.studentName}` : ''}! Montei seu treino no app (${generated.plan.routines.map(r => r.name).join(', ')}).\n\nToque no link para aplicar direto na sua conta:\n${generated.url}\n\nOu copie o código:\n${generated.code}`
    : ''

  return (
    <div className="narrow">
      <div className="hdr">
        <div className="row" style={{ gap: 10 }}>
          <button
            className="iconbtn"
            onClick={() => nav(isLocal ? '/personal' : '/home')}
            aria-label="Voltar"
          >
            <Icon name="chevronLeft" />
          </button>
          <div>
            <h1>Montador do Personal</h1>
            <div className="sub">
              {invite?.studentName
                ? `Aluno: ${invite.studentName}${invite.goal ? ` · ${invite.goal}` : ''}`
                : isLocal
                  ? 'Modo presencial · salva na sua conta'
                  : 'Monte a ficha e envie o link para o aluno'}
            </div>
          </div>
        </div>
      </div>

      {invite && (
        <div
          className="card small"
          style={{
            background: 'color-mix(in srgb, var(--acc) 14%, var(--surface))',
            borderColor: 'color-mix(in srgb, var(--acc) 35%, transparent)',
          }}
        >
          <strong>Convite de {invite.studentName || 'Aluno'}</strong>
          <div className="muted" style={{ marginTop: 4 }}>
            Objetivo: {invite.goal || 'Hipertrofia'}. Monte as fichas abaixo e toque em
            <strong> Gerar link / enviar para o aluno</strong> — não precisa criar conta.
          </div>
        </div>
      )}

      {/* Dados do Personal e configuração semanal */}
      <Section title="Dados do Personal">
        <div style={{ padding: '10px 14px', display: 'grid', gap: 10 }}>
          <label className="small muted" style={{ display: 'grid', gap: 4 }}>
            <span>Nome do Personal Trainer</span>
            <TextField
              value={trainerName}
              onChange={e => { setTrainerName(e.target.value); setGenerated(null) }}
              placeholder="Ex: Personal Rodrigo"
              maxLength={60}
            />
          </label>
          <label className="small muted" style={{ display: 'grid', gap: 4 }}>
            <span>Orientações / observações do treino</span>
            <TextField
              value={note}
              onChange={e => { setNote(e.target.value); setGenerated(null) }}
              placeholder="Ex: Cadência controlada, progredir carga semanalmente"
              maxLength={240}
            />
          </label>
        </div>
        <Row
          icon="calendar"
          iconTint="var(--orange)"
          title="Substituir grade semanal atual"
          subtitle="Se desligado, adiciona os novos treinos sem apagar os dias existentes."
        >
          <Switch checked={replaceWeek} onChange={v => { setReplaceWeek(v); setGenerated(null) }} />
        </Row>
      </Section>

      {/* Seletor de fichas (Treino A, B, C...) */}
      <div className="row between" style={{ margin: '12px 2px 8px', gap: 8, flexWrap: 'wrap' }}>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {routines.map((r, i) => {
            const on = i === activeIdx
            return (
              <button
                key={r.id}
                type="button"
                className={'chip nocap' + (on ? ' on' : '')}
                onClick={() => setActiveIdx(i)}
              >
                {r.name || `Treino ${i + 1}`} ({r.ex.length})
              </button>
            )
          })}
          {routines.length < 7 && (
            <Button size="sm" variant="tinted" icon="plus" onClick={addRoutineTab}>
              Novo treino
            </Button>
          )}
        </div>
        {routines.length > 1 && (
          <Button size="sm" variant="ghost" icon="trash" onClick={() => removeRoutineTab(activeIdx)}>
            Excluir ficha
          </Button>
        )}
      </div>

      {/* Edição da ficha ativa */}
      <Section title={`Ficha selecionada · ${activeRoutine.ex.length} exercício(s)`}>
        <div style={{ padding: '12px 14px', display: 'grid', gap: 12 }}>
          <label className="small muted" style={{ display: 'grid', gap: 4 }}>
            <span>Nome da ficha</span>
            <TextField
              value={activeRoutine.name}
              onChange={e => patchActiveRoutine(r => ({ ...r, name: e.target.value }))}
              placeholder="Ex: Treino A · Peito e Tríceps"
              maxLength={60}
            />
          </label>

          <div>
            <div className="small muted" style={{ marginBottom: 6 }}>Dias da semana</div>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {WEEK_DAYS_PT.map(d => {
                const picked = activeRoutine.days.includes(d.day)
                return (
                  <button
                    key={d.day}
                    type="button"
                    className={'chip nocap' + (picked ? ' on' : '')}
                    onClick={() => toggleDay(d.day)}
                  >
                    {d.short}
                  </button>
                )
              })}
            </div>
          </div>

          {activeRoutine.ex.length > 0 ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {activeRoutine.ex.map((item, idx) => {
                const exObj = EXIDX[item.id]
                const title = exObj ? exerciseNameFor(exObj) : item.id
                return (
                  <div
                    key={`${item.id}_${idx}`}
                    style={{
                      background: 'var(--surface-2)',
                      borderRadius: 12,
                      padding: '10px 12px',
                      display: 'grid',
                      gap: 8,
                    }}
                  >
                    <div className="row between" style={{ gap: 8 }}>
                      <strong style={{ fontSize: 'var(--fs-subhead)' }}>
                        {idx + 1}. {title}
                      </strong>
                      <div className="row" style={{ gap: 4 }}>
                        <button
                          type="button"
                          className="iconbtn"
                          style={{ width: 28, height: 28 }}
                          onClick={() => moveEx(idx, -1)}
                          aria-label="Mover para cima"
                        >
                          <Icon name="arrowUp" size={14} />
                        </button>
                        <button
                          type="button"
                          className="iconbtn"
                          style={{ width: 28, height: 28 }}
                          onClick={() => moveEx(idx, 1)}
                          aria-label="Mover para baixo"
                        >
                          <Icon name="arrowDown" size={14} />
                        </button>
                        <button
                          type="button"
                          className="iconbtn"
                          style={{ width: 28, height: 28, color: 'var(--red)' }}
                          onClick={() => removeEx(idx)}
                          aria-label="Remover exercício"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                      <label className="small muted" style={{ display: 'grid', gap: 3 }}>
                        <span>Séries</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          max="20"
                          className="field"
                          style={{ width: '100%', minWidth: 0 }}
                          value={item.sets}
                          onChange={e => updateEx(idx, 'sets', e.target.value)}
                        />
                      </label>
                      <label className="small muted" style={{ display: 'grid', gap: 3 }}>
                        <span>Reps</span>
                        <input
                          type="text"
                          className="field"
                          style={{ width: '100%', minWidth: 0 }}
                          placeholder="8-12"
                          value={item.reps}
                          onChange={e => updateEx(idx, 'reps', e.target.value)}
                        />
                      </label>
                      <label className="small muted" style={{ display: 'grid', gap: 3 }}>
                        <span>Descanso (s)</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="600"
                          step="15"
                          className="field"
                          style={{ width: '100%', minWidth: 0 }}
                          value={item.rest}
                          onChange={e => updateEx(idx, 'rest', e.target.value)}
                        />
                      </label>
                    </div>

                    <input
                      type="text"
                      className="field"
                      placeholder="Observação opcional (ex: drop-set na última)"
                      maxLength={140}
                      value={item.note || ''}
                      onChange={e => updateEx(idx, 'note', e.target.value)}
                    />
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="small muted" style={{ padding: '8px 0' }}>
              Nenhum exercício nesta ficha ainda. Busque e adicione abaixo.
            </div>
          )}
        </div>
      </Section>

      {/* Buscador de exercícios do catálogo */}
      <Section title="Adicionar exercícios do catálogo">
        <div style={{ padding: '10px 14px', display: 'grid', gap: 10 }}>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {POPULAR_QUERIES.map(p => (
              <button
                key={p.label}
                type="button"
                className="chip nocap"
                onClick={() => setQuery(p.q)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <SearchField
            value={query}
            onChange={e => setQuery(e.target.value)}
            onClear={() => setQuery('')}
            placeholder="Buscar exercício (ex: supino, agachamento, remada)..."
            aria-label="Buscar exercício"
          />
          <div style={{ display: 'grid', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
            {searchHits.map(exObj => (
              <button
                key={exObj.id}
                type="button"
                className="lrow tap"
                style={{ borderRadius: 10, padding: '8px 10px', background: 'var(--surface-2)' }}
                onClick={() => addExercise(exObj)}
              >
                <span className="lrow-i" style={{ '--tint': 'var(--acc)' }}>
                  <Icon name="plus" />
                </span>
                <span className="lrow-m">
                  <span className="lrow-t">{exerciseNameFor(exObj)}</span>
                  <span className="lrow-s">{[exObj.tp || exObj.bp, exObj.eq].filter(Boolean).join(' · ')}</span>
                </span>
              </button>
            ))}
            {searchHits.length === 0 && (
              <div className="small muted" style={{ padding: '8px 4px' }}>
                Nenhum exercício encontrado para "{query}".
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Botões finais */}
      <div style={{ display: 'grid', gap: 8, marginBottom: 24 }}>
        {isLocal ? (
          <>
            <Button variant="primary" icon="check" onClick={handleSaveLocal}>
              Salvar treino na minha conta ({validExercisesCount} exercício{validExercisesCount === 1 ? '' : 's'})
            </Button>
            <Button variant="tinted" icon="share" onClick={handleGenerateShare}>
              Gerar também link / código para compartilhar
            </Button>
          </>
        ) : (
          <Button variant="primary" icon="share" onClick={handleGenerateShare}>
            Gerar link / enviar para o aluno ({validExercisesCount} exercício{validExercisesCount === 1 ? '' : 's'})
          </Button>
        )}
      </div>

      {generated && (
        <Section
          title="Treino pronto para o aluno"
          footer="Envie o link pelo WhatsApp. Ao abrir, o aluno verá a prévia completa e aplicará tudo na conta com 1 toque."
        >
          <div style={{ padding: '12px 14px', display: 'grid', gap: 8 }}>
            <Button
              variant="primary"
              icon="chat"
              onClick={() => window.open(whatsappShareUrl('', shareMessage), '_blank', 'noopener')}
            >
              Enviar treino no WhatsApp
            </Button>
            <Button
              variant="tinted"
              icon="link"
              onClick={async () => {
                if (await copyText(generated.url)) toast('Link do treino copiado!')
              }}
            >
              Copiar link do treino
            </Button>
            <Button
              variant="ghost"
              icon="clipboard"
              onClick={async () => {
                if (await copyText(generated.code)) toast('Código OGP1 copiado!')
              }}
            >
              Copiar código OGP1
            </Button>
          </div>
        </Section>
      )}
    </div>
  )
}

export function PersonalImport () {
  const nav = useNavigate()
  const loc = useLocation()
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const params = useMemo(() => new URLSearchParams(loc.search), [loc.search])
  const urlPlanRaw = params.get('plan') || ''
  const [manualInput, setManualInput] = useState(urlPlanRaw)
  const plan = useMemo(
    () => decodePersonalPlan(urlPlanRaw || manualInput),
    [urlPlanRaw, manualInput]
  )
  const [replaceOverride, setReplaceOverride] = useState(null)
  const replaceWeek = replaceOverride !== null ? replaceOverride : !!plan?.replaceWeek

  const apply = () => {
    if (!plan) {
      toast('Link ou código de treino inválido.')
      return
    }
    const res = applyPersonalPlan(update, { ...plan, replaceWeek })
    toast(`Treino de ${plan.trainerName} aplicado (${res.routineCount} ficha(s))!`)
    nav('/plan')
  }

  return (
    <div className="narrow">
      <div className="hdr">
        <div className="row" style={{ gap: 10 }}>
          <button className="iconbtn" onClick={() => nav('/personal')} aria-label="Voltar">
            <Icon name="chevronLeft" />
          </button>
          <div>
            <h1>Treino do Personal</h1>
            <div className="sub">Confira e aplique na sua conta</div>
          </div>
        </div>
      </div>

      {!urlPlanRaw && (
        <Section title="Colar link ou código OGP1">
          <div style={{ padding: '10px 14px', display: 'grid', gap: 8 }}>
            <TextField
              value={manualInput}
              onChange={e => setManualInput(e.target.value)}
              placeholder="Cole aqui o link ou código enviado pelo Personal"
            />
          </div>
        </Section>
      )}

      {plan ? (
        <>
          <Section title={`Montado por ${plan.trainerName}`}>
            {plan.note && (
              <Row icon="info" iconTint="var(--blue)" title="Observações" subtitle={plan.note} />
            )}
            <Row
              icon="calendar"
              iconTint="var(--orange)"
              title="Substituir grade semanal atual"
              subtitle="Se ligado, limpa os dias antigos e coloca este novo plano semanal."
            >
              <Switch checked={replaceWeek} onChange={setReplaceOverride} />
            </Row>
          </Section>

          {plan.routines.map((r, i) => {
            const dayLabels = WEEK_DAYS_PT.filter(d => r.days.includes(d.day)).map(d => d.short).join(', ')
            return (
              <Section
                key={`${r.name}_${i}`}
                title={`${r.name}${dayLabels ? ` · ${dayLabels}` : ''}`}
              >
                {r.ex.map((item, j) => {
                  const exObj = EXIDX[item.id]
                  const name = exObj ? exerciseNameFor(exObj) : item.id
                  const meta = [`${item.sets} × ${item.reps}`, item.rest ? `${item.rest}s descanso` : null, item.note || null]
                    .filter(Boolean)
                    .join(' · ')
                  return (
                    <Row
                      key={`${item.id}_${j}`}
                      icon="dumbbell"
                      iconTint="var(--acc)"
                      title={name}
                      subtitle={meta}
                    />
                  )
                })}
              </Section>
            )
          })}

          <div style={{ marginBottom: 24 }}>
            <Button variant="primary" icon="check" onClick={apply}>
              Aplicar treino na minha conta
            </Button>
          </div>
        </>
      ) : (
        <Section title="Aguardando treino válido">
          <Row
            icon="info"
            iconTint="var(--grey)"
            title="Nenhum treino carregado"
            subtitle="Cole acima o link completo ou o código OGP1:... enviado pelo seu Personal."
          />
        </Section>
      )}
    </div>
  )
}
