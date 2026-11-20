import { useMemo, useState } from 'react'
import Icon from './Icon.jsx'
import CardHead from './CardHead.jsx'
import { Button } from './ui.jsx'
import { useUI } from '../store/useUI.js'
import { getHeartRateZone, useSmartwatchBle } from '../lib/smartwatch-ble.js'
import { openSmartwatchSheet } from './SmartwatchBleCard.jsx'

function formatSleep (hours) {
  const clean = Math.max(0, Number(hours) || 0)
  const h = Math.floor(clean)
  const m = Math.round((clean - h) * 60)
  if (m === 60) return `${h + 1}h 00m`
  return m > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${h}h 00m`
}

function sleepQuality (hours) {
  const h = Number(hours) || 0
  if (h >= 7.5) return { label: 'Ótimo', color: 'var(--green)' }
  if (h >= 6.5) return { label: 'Bom', color: 'var(--indigo)' }
  return { label: 'Curto', color: 'var(--orange)' }
}

function formatMetricBarLabel (day, metric) {
  if (metric === 'calories') return String(Math.round(day.caloriesKcal))
  if (metric === 'sleep') return `${day.sleepHours.toFixed(1)}h`
  return day.steps >= 1000 ? `${(day.steps / 1000).toFixed(1)}k` : String(day.steps)
}

const METRIC_CONFIG = {
  calories: { label: 'Calorias', color: 'var(--orange)', unit: 'kcal' },
  sleep: { label: 'Sono', color: 'var(--indigo)', unit: 'h' },
  steps: { label: 'Passos', color: 'var(--green)', unit: 'passos' },
}

export default function WatchDailyCard () {
  const watch = useSmartwatchBle()
  const days = watch.recentDays || []
  const [selectedIso, setSelectedIso] = useState(() => watch.todayIso)
  const [chartMetric, setChartMetric] = useState('calories') // 'calories' | 'sleep' | 'steps'
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(null)

  const selectedDay = useMemo(() => {
    return days.find(d => d.iso === selectedIso) || days[days.length - 1] || {
      iso: watch.todayIso,
      weekdayShort: 'Hoje',
      dayNum: '--',
      monthShort: '',
      isToday: true,
      caloriesKcal: watch.dailyCaloriesKcal || 0,
      activeCaloriesKcal: watch.activeCaloriesKcal || 0,
      sleepHours: watch.sleepHours || 0,
      steps: watch.stepsToday || 0,
      restingBpm: watch.restingBpm || 64,
      maxBpm: watch.maxBpm || 120,
      spo2Percent: watch.spo2Percent || 98,
      activeMinutes: watch.activeMinutes || 0,
    }
  }, [days, selectedIso, watch])

  const openEditor = () => {
    if (editing) {
      setEditing(false)
      return
    }
    setDraft({
      caloriesKcal: String(Math.round(selectedDay.caloriesKcal)),
      activeCaloriesKcal: String(Math.round(selectedDay.activeCaloriesKcal)),
      sleepHours: String(selectedDay.sleepHours),
      steps: String(selectedDay.steps),
      restingBpm: String(selectedDay.restingBpm),
      spo2Percent: String(selectedDay.spo2Percent),
      activeMinutes: String(selectedDay.activeMinutes),
    })
    setEditing(true)
  }

  const selectDay = iso => {
    setSelectedIso(iso)
    setEditing(false)
  }

  const saveDay = e => {
    e.preventDefault()
    if (!draft) return
    watch.updateDayMetrics(selectedDay.iso, {
      caloriesKcal: Math.max(0, parseFloat(draft.caloriesKcal) || 0),
      activeCaloriesKcal: Math.max(0, parseFloat(draft.activeCaloriesKcal) || 0),
      sleepHours: Math.max(0, Math.min(24, parseFloat(draft.sleepHours) || 0)),
      steps: Math.max(0, parseInt(draft.steps, 10) || 0),
      restingBpm: Math.max(30, Math.min(180, parseInt(draft.restingBpm, 10) || 64)),
      spo2Percent: Math.max(70, Math.min(100, parseInt(draft.spo2Percent, 10) || 98)),
      activeMinutes: Math.max(0, Math.min(1440, parseInt(draft.activeMinutes, 10) || 0)),
    })
    setEditing(false)
    useUI.getState().toast('Dados do relógio salvos')
  }

  const calPct = Math.min(100, Math.round((selectedDay.caloriesKcal / Math.max(1, watch.caloriesGoal || 2400)) * 100))
  const sleepPct = Math.min(100, Math.round((selectedDay.sleepHours / Math.max(1, watch.sleepGoal || 8)) * 100))
  const stepsPct = Math.min(100, Math.round((selectedDay.steps / Math.max(1, watch.stepsGoal || 8000)) * 100))
  const sleepQ = sleepQuality(selectedDay.sleepHours)
  const distKm = ((selectedDay.steps * 0.74) / 1000).toFixed(1)
  const liveToday = selectedDay.isToday && watch.isConnected && watch.currentBpm > 0
  const zone = getHeartRateZone(liveToday ? watch.currentBpm : selectedDay.restingBpm)

  const metricStats = useMemo(() => {
    const vals = days.map(d => (
      chartMetric === 'calories' ? d.caloriesKcal
        : chartMetric === 'sleep' ? d.sleepHours
          : d.steps
    ))
    const maxVal = Math.max(1, ...vals)
    const sum = vals.reduce((a, b) => a + b, 0)
    const avg = vals.length ? sum / vals.length : 0
    return { vals, maxVal, sum, avg }
  }, [days, chartMetric])

  const activeMeta = METRIC_CONFIG[chartMetric]

  return (
    <div className="card">
      <CardHead
        icon={watch.isConnected && watch.currentBpm > 0 ? 'heart' : 'watch'}
        tint={watch.isConnected ? 'var(--red)' : 'var(--blue)'}
        eyebrow={watch.isConnected ? watch.connectedDeviceName : 'Smartwatch · Redmi / Xiaomi / Samsung'}
        title="Resumo do Relógio & Corpo"
        sub={selectedDay.isToday ? 'Hoje' : `${selectedDay.weekdayShort}, ${selectedDay.dayNum} ${selectedDay.monthShort}`}
        action={
          <Button size="sm" variant="tinted" onClick={() => openSmartwatchSheet()}>
            {watch.isConnected ? 'Relógio' : 'Conectar'}
          </Button>
        }
      />

      {/* Faixa de seleção dos últimos 7 dias */}
      <div
        role="tablist"
        aria-label="Últimos 7 dias"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: 5,
          marginTop: 12,
        }}
      >
        {days.map(d => {
          const active = d.iso === selectedDay.iso
          return (
            <button
              key={d.iso}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectDay(d.iso)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px 2px',
                borderRadius: 10,
                background: active ? 'var(--acc)' : 'var(--surface-2)',
                color: active ? 'var(--on-acc)' : 'var(--label)',
                fontWeight: active ? 700 : 500,
                transition: 'transform var(--fast) var(--ease)',
              }}
            >
              <span style={{ fontSize: 'var(--fs-caption2)', opacity: active ? 0.92 : 0.7 }}>
                {d.isToday ? 'Hoje' : d.weekdayShort}
              </span>
              <span style={{ fontSize: 'var(--fs-footnote)', marginTop: 1 }}>{d.dayNum}</span>
            </button>
          )
        })}
      </div>

      {/* Grade 2x2 de Métricas do Dia */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 8,
          marginTop: 12,
        }}
      >
        {/* Calorias */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 12,
            padding: '10px 11px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            minWidth: 0,
          }}
        >
          <div className="row" style={{ gap: 5, color: 'var(--orange)', fontSize: 'var(--fs-caption)', fontWeight: 600 }}>
            <Icon name="flame" size={14} />
            <span>Calorias no dia</span>
          </div>
          <div style={{ fontSize: 'var(--fs-title3)', fontWeight: 700, lineHeight: 1.15 }}>
            {Math.round(selectedDay.caloriesKcal).toLocaleString('pt-BR')} <span className="small muted" style={{ fontWeight: 500 }}>kcal</span>
          </div>
          <div className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
            Ativas: {Math.round(selectedDay.activeCaloriesKcal)} kcal · Meta {watch.caloriesGoal}
          </div>
          <div style={{ height: 4, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden', marginTop: 2 }}>
            <div style={{ width: `${calPct}%`, height: '100%', background: 'var(--orange)', borderRadius: 99 }} />
          </div>
        </div>

        {/* Sono */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 12,
            padding: '10px 11px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            minWidth: 0,
          }}
        >
          <div className="row between" style={{ gap: 4 }}>
            <div className="row" style={{ gap: 5, color: 'var(--indigo)', fontSize: 'var(--fs-caption)', fontWeight: 600 }}>
              <Icon name="moon" size={14} />
              <span>Sono</span>
            </div>
            <span style={{ fontSize: 'var(--fs-caption2)', fontWeight: 700, color: sleepQ.color }}>
              {sleepQ.label}
            </span>
          </div>
          <div style={{ fontSize: 'var(--fs-title3)', fontWeight: 700, lineHeight: 1.15 }}>
            {formatSleep(selectedDay.sleepHours)}
          </div>
          <div className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
            Meta {watch.sleepGoal}h ({sleepPct}%)
          </div>
          <div style={{ height: 4, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden', marginTop: 2 }}>
            <div style={{ width: `${sleepPct}%`, height: '100%', background: 'var(--indigo)', borderRadius: 99 }} />
          </div>
        </div>

        {/* Passos */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 12,
            padding: '10px 11px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            minWidth: 0,
          }}
        >
          <div className="row" style={{ gap: 5, color: 'var(--green)', fontSize: 'var(--fs-caption)', fontWeight: 600 }}>
            <Icon name="figureRun" size={14} />
            <span>Passos</span>
          </div>
          <div style={{ fontSize: 'var(--fs-title3)', fontWeight: 700, lineHeight: 1.15 }}>
            {selectedDay.steps.toLocaleString('pt-BR')}
          </div>
          <div className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
            ~{distKm} km · {selectedDay.activeMinutes} min ativos
          </div>
          <div style={{ height: 4, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden', marginTop: 2 }}>
            <div style={{ width: `${stepsPct}%`, height: '100%', background: 'var(--green)', borderRadius: 99 }} />
          </div>
        </div>

        {/* Batimentos & SpO2 */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 12,
            padding: '10px 11px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            minWidth: 0,
          }}
        >
          <div className="row between" style={{ gap: 4 }}>
            <div className="row" style={{ gap: 5, color: 'var(--red)', fontSize: 'var(--fs-caption)', fontWeight: 600 }}>
              <Icon name="heart" size={14} />
              <span>{liveToday ? 'BPM ao vivo' : 'Batimentos'}</span>
            </div>
            <span className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
              SpO₂ {selectedDay.spo2Percent}%
            </span>
          </div>
          <div style={{ fontSize: 'var(--fs-title3)', fontWeight: 700, lineHeight: 1.15 }}>
            {liveToday ? `${watch.currentBpm}` : `${selectedDay.restingBpm}`} <span className="small muted" style={{ fontWeight: 500 }}>{liveToday ? 'BPM' : 'BPM rep.'}</span>
          </div>
          <div className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
            {liveToday ? zone.label : `Repouso ${selectedDay.restingBpm} · Pico ${selectedDay.maxBpm} BPM`}
          </div>
          {liveToday && (
            <div style={{ fontSize: 'var(--fs-caption2)', color: 'var(--label-2)' }}>
              Pico hoje: {Math.max(selectedDay.maxBpm, watch.maxBpm || 0)} BPM
            </div>
          )}
        </div>
      </div>

      {/* Gráfico de Barras dos Últimos 7 Dias */}
      <div
        style={{
          marginTop: 12,
          padding: '12px',
          borderRadius: 12,
          background: 'var(--surface-2)',
        }}
      >
        <div className="row between" style={{ gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
          <span className="small" style={{ fontWeight: 600 }}>Histórico de 7 dias</span>
          <div className="row" style={{ gap: 4 }}>
            {Object.entries(METRIC_CONFIG).map(([key, cfg]) => {
              const active = chartMetric === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChartMetric(key)}
                  style={{
                    padding: '4px 9px',
                    borderRadius: 999,
                    fontSize: 'var(--fs-caption2)',
                    fontWeight: active ? 700 : 500,
                    background: active ? cfg.color : 'var(--surface-3)',
                    color: active ? (key === 'sleep' ? '#ffffff' : '#0c0e12') : 'var(--label-2)',
                  }}
                >
                  {cfg.label}
                </button>
              )
            })}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 6,
            alignItems: 'end',
            height: 108,
            paddingTop: 16,
          }}
        >
          {days.map((d, i) => {
            const val = metricStats.vals[i] || 0
            const pct = Math.max(12, Math.round((val / metricStats.maxVal) * 100))
            const isSel = d.iso === selectedDay.iso
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => selectDay(d.iso)}
                aria-label={`${d.weekdayShort} ${d.dayNum}: ${formatMetricBarLabel(d, chartMetric)}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  height: '100%',
                  gap: 4,
                  minWidth: 0,
                }}
              >
                <span style={{ fontSize: '10px', color: isSel ? 'var(--label)' : 'var(--label-2)', fontWeight: isSel ? 700 : 500 }}>
                  {formatMetricBarLabel(d, chartMetric)}
                </span>
                <div
                  style={{
                    width: '72%',
                    height: `${Math.round((pct / 100) * 56)}px`,
                    borderRadius: '6px 6px 3px 3px',
                    background: activeMeta.color,
                    opacity: isSel ? 1 : 0.42,
                    transition: 'height 180ms var(--ease), opacity 140ms var(--ease)',
                  }}
                />
                <span style={{ fontSize: 'var(--fs-caption2)', color: isSel ? 'var(--label)' : 'var(--label-2)', fontWeight: isSel ? 700 : 400 }}>
                  {d.isToday ? 'Hoje' : d.weekdayShort}
                </span>
              </button>
            )
          })}
        </div>

        <div className="row between muted" style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--sep-op)', fontSize: 'var(--fs-caption2)' }}>
          <span>
            Média 7d:{' '}
            <strong style={{ color: 'var(--label)' }}>
              {chartMetric === 'sleep'
                ? formatSleep(metricStats.avg)
                : `${Math.round(metricStats.avg).toLocaleString('pt-BR')} ${activeMeta.unit}`}
            </strong>
          </span>
          <span>
            Semana:{' '}
            <strong style={{ color: 'var(--label)' }}>
              {chartMetric === 'sleep'
                ? `${metricStats.sum.toFixed(1)}h`
                : `${Math.round(metricStats.sum).toLocaleString('pt-BR')} ${activeMeta.unit}`}
            </strong>
          </span>
        </div>
      </div>

      {/* Edição rápida dos dados do dia selecionado */}
      <div className="row between" style={{ marginTop: 10 }}>
        <Button size="sm" variant="ghost" icon="pencil" onClick={openEditor}>
          {editing ? 'Fechar edição' : 'Ajustar dados deste dia'}
        </Button>
        <span className="dim" style={{ fontSize: 'var(--fs-caption2)' }}>
          {selectedDay.isToday ? 'Sincronização em tempo real' : `${selectedDay.dayNum}/${selectedDay.monthShort}`}
        </span>
      </div>

      {editing && draft && (
        <form onSubmit={saveDay} style={{ marginTop: 10, display: 'grid', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Calorias do dia (kcal)</span>
              <input
                type="number"
                inputMode="numeric"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.caloriesKcal}
                onChange={e => setDraft({ ...draft, caloriesKcal: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Calorias ativas (kcal)</span>
              <input
                type="number"
                inputMode="numeric"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.activeCaloriesKcal}
                onChange={e => setDraft({ ...draft, activeCaloriesKcal: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Sono (horas)</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0"
                max="24"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.sleepHours}
                onChange={e => setDraft({ ...draft, sleepHours: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Passos</span>
              <input
                type="number"
                inputMode="numeric"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.steps}
                onChange={e => setDraft({ ...draft, steps: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>FC Repouso (BPM)</span>
              <input
                type="number"
                inputMode="numeric"
                min="30"
                max="180"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.restingBpm}
                onChange={e => setDraft({ ...draft, restingBpm: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>SpO₂ (%) / Min ativos</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <input
                  type="number"
                  inputMode="numeric"
                  min="70"
                  max="100"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={draft.spo2Percent}
                  onChange={e => setDraft({ ...draft, spo2Percent: e.target.value })}
                  aria-label="SpO2"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="1440"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={draft.activeMinutes}
                  onChange={e => setDraft({ ...draft, activeMinutes: e.target.value })}
                  aria-label="Minutos ativos"
                />
              </div>
            </label>
          </div>
          <Button type="submit" variant="primary" size="sm">Salvar dados do dia</Button>
        </form>
      )}
    </div>
  )
}
