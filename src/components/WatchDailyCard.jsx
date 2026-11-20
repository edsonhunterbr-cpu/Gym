import { useMemo, useState } from 'react'
import Icon from './Icon.jsx'
import CardHead from './CardHead.jsx'
import { Button } from './ui.jsx'
import { useUI } from '../store/useUI.js'
import { getHeartRateZone, useSmartwatchBle } from '../lib/smartwatch-ble.js'
import { openSmartwatchSheet } from './SmartwatchBleCard.jsx'

function splitSleep (hours) {
  const clean = Math.max(0, Number(hours) || 0)
  const totalMin = Math.round(clean * 60)
  return {
    h: Math.floor(totalMin / 60),
    m: totalMin % 60,
  }
}

function formatSleep (hours) {
  const clean = Math.max(0, Number(hours) || 0)
  if (clean <= 0) return '--h --m'
  const { h, m } = splitSleep(clean)
  return `${h}h ${String(m).padStart(2, '0')}m`
}

function sleepQuality (hours) {
  const h = Number(hours) || 0
  if (h <= 0) return { label: 'Sem registro', color: 'var(--label-2)' }
  if (h >= 7.5) return { label: 'Ótimo', color: 'var(--green)' }
  if (h >= 6.5) return { label: 'Bom', color: 'var(--indigo)' }
  return { label: 'Curto', color: 'var(--orange)' }
}

function formatMetricBarLabel (day, metric) {
  if (metric === 'calories') return day.caloriesKcal > 0 ? String(Math.round(day.caloriesKcal)) : '--'
  if (metric === 'sleep') {
    if (!(day.sleepHours > 0)) return '--'
    const { h, m } = splitSleep(day.sleepHours)
    return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
  }
  if (!(day.steps > 0)) return '--'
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
      distanceKm: watch.distanceKm || 0,
      restingBpm: watch.restingBpm || 0,
      maxBpm: watch.maxBpm || 0,
      spo2Percent: watch.spo2Percent || 0,
      activeMinutes: watch.activeMinutes || 0,
    }
  }, [days, selectedIso, watch])

  const openEditor = () => {
    if (editing) {
      setEditing(false)
      return
    }
    const { h, m } = splitSleep(selectedDay.sleepHours)
    const displayBpm =
      selectedDay.isToday && watch.currentBpm > 0
        ? watch.currentBpm
        : selectedDay.restingBpm
    setDraft({
      caloriesKcal: selectedDay.caloriesKcal > 0 ? String(Math.round(selectedDay.caloriesKcal)) : '',
      sleepH: selectedDay.sleepHours > 0 ? String(h) : '',
      sleepM: selectedDay.sleepHours > 0 ? String(m) : '',
      steps: selectedDay.steps > 0 ? String(selectedDay.steps) : '',
      bpm: displayBpm > 0 ? String(displayBpm) : '',
      spo2Percent: selectedDay.spo2Percent > 0 ? String(selectedDay.spo2Percent) : '',
      distanceKm: selectedDay.distanceKm > 0 ? String(selectedDay.distanceKm) : '',
      activeMinutes: selectedDay.activeMinutes > 0 ? String(selectedDay.activeMinutes) : '',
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
    const sleepH = Math.max(0, Math.min(24, parseInt(draft.sleepH, 10) || 0))
    const sleepM = Math.max(0, Math.min(59, parseInt(draft.sleepM, 10) || 0))
    const sleepHours = Number((sleepH + sleepM / 60).toFixed(2))
    const bpmVal = Math.max(0, parseInt(draft.bpm, 10) || 0)
    const calVal = Math.max(0, parseFloat(draft.caloriesKcal) || 0)
    const stepsVal = Math.max(0, parseInt(draft.steps, 10) || 0)
    const distVal = Math.max(0, parseFloat(String(draft.distanceKm || '').replace(',', '.')) || 0)
    const spo2Val = draft.spo2Percent === '' ? 0 : Math.max(70, Math.min(100, parseInt(draft.spo2Percent, 10) || 0))
    const minVal = Math.max(0, Math.min(1440, parseInt(draft.activeMinutes, 10) || 0))

    watch.updateDayMetrics(selectedDay.iso, {
      caloriesKcal: calVal,
      sleepHours: Math.min(24, sleepHours),
      steps: stepsVal,
      restingBpm: bpmVal,
      ...(selectedDay.isToday ? { currentBpm: bpmVal } : {}),
      spo2Percent: spo2Val,
      distanceKm: distVal,
      activeMinutes: minVal,
    })
    setEditing(false)
    useUI.getState().toast('Dados igualados ao visor do relógio')
  }

  const handleResetAll = () => {
    watch.resetAllWatchData()
    setEditing(false)
    useUI.getState().toast('Dados do relógio zerados')
  }

  const calPct = Math.min(100, Math.round((selectedDay.caloriesKcal / Math.max(1, watch.caloriesGoal || 2400)) * 100))
  const sleepPct = Math.min(100, Math.round((selectedDay.sleepHours / Math.max(1, watch.sleepGoal || 8)) * 100))
  const stepsPct = Math.min(100, Math.round((selectedDay.steps / Math.max(1, watch.stepsGoal || 8000)) * 100))
  const sleepQ = sleepQuality(selectedDay.sleepHours)
  const distKm = selectedDay.distanceKm > 0
    ? Number(selectedDay.distanceKm).toFixed(1)
    : selectedDay.steps > 0
      ? ((selectedDay.steps * 0.74) / 1000).toFixed(1)
      : '0.0'

  const liveToday = selectedDay.isToday && watch.connectionType === 'ble' && watch.currentBpm > 0
  const displayedBpm = selectedDay.isToday && watch.currentBpm > 0
    ? watch.currentBpm
    : selectedDay.restingBpm
  const zone = getHeartRateZone(displayedBpm)

  const hasDayData =
    selectedDay.caloriesKcal > 0 ||
    selectedDay.sleepHours > 0 ||
    selectedDay.steps > 0 ||
    displayedBpm > 0 ||
    selectedDay.spo2Percent > 0

  const metricStats = useMemo(() => {
    const vals = days.map(d => (
      chartMetric === 'calories' ? d.caloriesKcal
        : chartMetric === 'sleep' ? d.sleepHours
          : d.steps
    ))
    const positive = vals.filter(v => v > 0)
    const maxVal = Math.max(1, ...vals)
    const sum = vals.reduce((a, b) => a + b, 0)
    const avg = positive.length ? sum / positive.length : 0
    return { vals, maxVal, sum, avg, recordedCount: positive.length }
  }, [days, chartMetric])

  const activeMeta = METRIC_CONFIG[chartMetric]

  return (
    <div className="card">
      <CardHead
        icon={liveToday ? 'heart' : 'watch'}
        tint={liveToday ? 'var(--red)' : 'var(--blue)'}
        eyebrow={watch.isConnected ? watch.connectedDeviceName : 'Smartwatch · Redmi / Xiaomi / Samsung'}
        title="Resumo do Relógio & Corpo"
        sub={selectedDay.isToday ? 'Hoje' : `${selectedDay.weekdayShort}, ${selectedDay.dayNum} ${selectedDay.monthShort}`}
        action={
          <Button size="sm" variant="tinted" onClick={() => openSmartwatchSheet()}>
            {watch.isConnected ? 'Relógio' : 'Conectar'}
          </Button>
        }
      />

      {!hasDayData && !editing && (
        <div
          className="small muted"
          style={{
            marginTop: 10,
            padding: '9px 11px',
            borderRadius: 10,
            background: 'var(--surface-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span>Nenhum dado divergente: conecte por Bluetooth ou digite o que aparece no visor do relógio.</span>
          <Button size="sm" variant="primary" onClick={openEditor}>
            Igualar ao visor do relógio
          </Button>
        </div>
      )}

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
            {selectedDay.caloriesKcal > 0
              ? Math.round(selectedDay.caloriesKcal).toLocaleString('pt-BR')
              : '--'}{' '}
            <span className="small muted" style={{ fontWeight: 500 }}>kcal</span>
          </div>
          <div className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
            {selectedDay.activeCaloriesKcal > 0 && selectedDay.activeCaloriesKcal !== selectedDay.caloriesKcal
              ? `Ativas: ${Math.round(selectedDay.activeCaloriesKcal)} kcal · Meta ${watch.caloriesGoal}`
              : `Meta ${watch.caloriesGoal} kcal (${calPct}%)`}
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
            {selectedDay.steps > 0 ? selectedDay.steps.toLocaleString('pt-BR') : '-- passos'}
          </div>
          <div className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
            {selectedDay.steps > 0 || selectedDay.distanceKm > 0 || selectedDay.activeMinutes > 0
              ? `${distKm} km · ${selectedDay.activeMinutes} min ativos`
              : `Meta ${watch.stepsGoal.toLocaleString('pt-BR')} passos`}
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
              SpO₂ {selectedDay.spo2Percent > 0 ? `${selectedDay.spo2Percent}%` : '--%'}
            </span>
          </div>
          <div style={{ fontSize: 'var(--fs-title3)', fontWeight: 700, lineHeight: 1.15 }}>
            {displayedBpm > 0 ? displayedBpm : '--'}{' '}
            <span className="small muted" style={{ fontWeight: 500 }}>BPM</span>
          </div>
          <div className="muted" style={{ fontSize: 'var(--fs-caption2)' }}>
            {displayedBpm > 0
              ? (liveToday
                ? zone.label
                : selectedDay.maxBpm > 0
                  ? `Pico ${selectedDay.maxBpm} BPM`
                  : zone.label)
              : 'Sem leitura ainda'}
          </div>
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
            const barHeight = val > 0 ? Math.max(10, Math.round((val / metricStats.maxVal) * 56)) : 4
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
                    height: `${barHeight}px`,
                    borderRadius: '6px 6px 3px 3px',
                    background: val > 0 ? activeMeta.color : 'var(--surface-3)',
                    opacity: val > 0 ? (isSel ? 1 : 0.45) : 0.7,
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
            Média:{' '}
            <strong style={{ color: 'var(--label)' }}>
              {metricStats.recordedCount === 0
                ? '--'
                : chartMetric === 'sleep'
                  ? formatSleep(metricStats.avg)
                  : `${Math.round(metricStats.avg).toLocaleString('pt-BR')} ${activeMeta.unit}`}
            </strong>
          </span>
          <span>
            Semana:{' '}
            <strong style={{ color: 'var(--label)' }}>
              {metricStats.sum === 0
                ? '--'
                : chartMetric === 'sleep'
                  ? formatSleep(metricStats.sum)
                  : `${Math.round(metricStats.sum).toLocaleString('pt-BR')} ${activeMeta.unit}`}
            </strong>
          </span>
        </div>
      </div>

      {/* Edição rápida igualando aos números do visor do relógio */}
      <div className="row between" style={{ marginTop: 10 }}>
        <Button size="sm" variant={editing ? 'ghost' : 'tinted'} icon="pencil" onClick={openEditor}>
          {editing ? 'Fechar edição' : 'Igualar ao visor do relógio'}
        </Button>
        <span className="dim" style={{ fontSize: 'var(--fs-caption2)' }}>
          {selectedDay.isToday
            ? (watch.connectionType === 'ble' ? 'Bluetooth ativo' : 'Sincronização manual/BLE')
            : `${selectedDay.dayNum}/${selectedDay.monthShort}`}
        </span>
      </div>

      {editing && draft && (
        <form onSubmit={saveDay} style={{ marginTop: 10, display: 'grid', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Calorias no visor (kcal)</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Ex: 420"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.caloriesKcal}
                onChange={e => setDraft({ ...draft, caloriesKcal: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Passos no visor</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Ex: 5840"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.steps}
                onChange={e => setDraft({ ...draft, steps: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Sono (horas e min)</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="24"
                  placeholder="Horas"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={draft.sleepH}
                  onChange={e => setDraft({ ...draft, sleepH: e.target.value })}
                  aria-label="Horas de sono"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="59"
                  placeholder="Min"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={draft.sleepM}
                  onChange={e => setDraft({ ...draft, sleepM: e.target.value })}
                  aria-label="Minutos de sono"
                />
              </div>
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Batimento / Repouso (BPM)</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="235"
                placeholder="Ex: 72"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.bpm}
                onChange={e => setDraft({ ...draft, bpm: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Oxigenação SpO₂ (%)</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="100"
                placeholder="Ex: 98"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={draft.spo2Percent}
                onChange={e => setDraft({ ...draft, spo2Percent: e.target.value })}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 3 }}>
              <span>Distância (km) / Min ativos</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  placeholder="km"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={draft.distanceKm}
                  onChange={e => setDraft({ ...draft, distanceKm: e.target.value })}
                  aria-label="Distância em km"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="1440"
                  placeholder="min"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={draft.activeMinutes}
                  onChange={e => setDraft({ ...draft, activeMinutes: e.target.value })}
                  aria-label="Minutos ativos"
                />
              </div>
            </label>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Button type="submit" variant="primary" size="sm" style={{ flex: 1 }}>
              Salvar igual ao relógio
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleResetAll}>
              Zerar dados
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
