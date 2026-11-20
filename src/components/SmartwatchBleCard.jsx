import { useState } from 'react'
import { Section, Row, Button } from './ui.jsx'
import Icon from './Icon.jsx'
import { useUI } from '../store/useUI.js'
import {
  WATCH_PRESETS,
  getHeartRateZone,
  useSmartwatchBle,
} from '../lib/smartwatch-ble.js'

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

export default function SmartwatchBleCard ({ onClose }) {
  const watch = useSmartwatchBle()
  const liveBpm = watch.currentBpm || watch.restingBpm || 0
  const zone = getHeartRateZone(liveBpm)
  const [editingMetrics, setEditingMetrics] = useState(false)
  const [dailyKcalDraft, setDailyKcalDraft] = useState('')
  const [bpmDraft, setBpmDraft] = useState('')
  const [stepsDraft, setStepsDraft] = useState('')
  const [sleepHDraft, setSleepHDraft] = useState('')
  const [sleepMDraft, setSleepMDraft] = useState('')
  const [spo2Draft, setSpo2Draft] = useState('')

  const seedDraftsFromWatch = () => {
    const { h, m } = splitSleep(watch.sleepHours)
    const bpm = watch.currentBpm || watch.restingBpm || 0
    setDailyKcalDraft(watch.dailyCaloriesKcal > 0 ? String(Math.round(watch.dailyCaloriesKcal)) : '')
    setBpmDraft(bpm > 0 ? String(bpm) : '')
    setStepsDraft(watch.stepsToday > 0 ? String(watch.stepsToday) : '')
    setSleepHDraft(watch.sleepHours > 0 ? String(h) : '')
    setSleepMDraft(watch.sleepHours > 0 ? String(m) : '')
    setSpo2Draft(watch.spo2Percent > 0 ? String(watch.spo2Percent) : '')
  }

  const saveMetrics = e => {
    e.preventDefault()
    const sleepH = Math.max(0, Math.min(24, parseInt(sleepHDraft, 10) || 0))
    const sleepM = Math.max(0, Math.min(59, parseInt(sleepMDraft, 10) || 0))
    const sleepHours = Number((sleepH + sleepM / 60).toFixed(2))
    const bpmVal = Math.max(0, parseInt(bpmDraft, 10) || 0)
    const spo2Val = spo2Draft === '' ? 0 : Math.max(70, Math.min(100, parseInt(spo2Draft, 10) || 0))

    watch.updateDailyMetrics({
      dailyCaloriesKcal: Math.max(0, parseInt(dailyKcalDraft, 10) || 0),
      restingBpm: bpmVal,
      currentBpm: bpmVal,
      stepsToday: Math.max(0, parseInt(stepsDraft, 10) || 0),
      sleepHours: Math.min(24, sleepHours),
      spo2Percent: spo2Val,
    })
    setEditingMetrics(false)
    useUI.getState().toast('Dados igualados ao visor do relógio')
  }

  const handleResetAll = () => {
    watch.resetAllWatchData()
    setDailyKcalDraft('')
    setBpmDraft('')
    setStepsDraft('')
    setSleepHDraft('')
    setSleepMDraft('')
    setSpo2Draft('')
    setEditingMetrics(false)
    useUI.getState().toast('Dados do relógio zerados')
  }

  return <>
    {/* Cartão de Status Ao Vivo */}
    <Section
      title="Status do Relógio"
      footer={
        watch.connectionError
          ? <span style={{ color: 'var(--red)' }}>{watch.connectionError}</span>
          : watch.statusNote || (watch.isConnected
            ? 'Os batimentos recebidos via Bluetooth são exibidos ao vivo durante o treino.'
            : 'Conecte seu Redmi, Xiaomi ou Samsung via Bluetooth ou iguale manualmente ao visor do relógio.')
      }
    >
      <Row
        icon={watch.connectionType === 'ble' && watch.currentBpm > 0 ? 'heart' : 'watch'}
        iconTint={watch.connectionType === 'ble' ? 'var(--green)' : watch.isConnected ? 'var(--blue)' : 'var(--grey)'}
        title={watch.isConnected ? watch.connectedDeviceName : 'Nenhum relógio conectado'}
        subtitle={
          watch.isConnected
            ? (watch.connectionType === 'ble'
              ? `${zone.label}${watch.batteryPercent != null ? ` · Bateria ${watch.batteryPercent}%` : ''}`
              : 'Modelo selecionado · iguale ou busque via Bluetooth')
            : 'Toque abaixo para buscar seu relógio'
        }
        value={liveBpm > 0 ? `${liveBpm} BPM` : undefined}
      >
        {watch.isConnected && (
          <Button size="sm" variant="tinted" onClick={watch.disconnectWatch}>
            Desconectar
          </Button>
        )}
      </Row>

      {watch.connectionType === 'ble' && (
        <Row
          icon="flame"
          iconTint="var(--orange)"
          title="Sessão Bluetooth atual"
          subtitle={`Média ${watch.avgBpm || '--'} BPM · Pico ${watch.maxBpm || '--'} BPM`}
          value={watch.sessionCaloriesKcal > 0 ? `${Math.round(watch.sessionCaloriesKcal)} kcal` : '0 kcal'}
        >
          {watch.sessionCaloriesKcal > 0 && (
            <button
              type="button"
              className="iconbtn"
              style={{ width: 30, height: 30, fontSize: 'var(--fs-footnote)' }}
              onClick={watch.resetSessionCalories}
              aria-label="Zerar calorias da sessão"
              title="Zerar calorias da sessão"
            >
              <Icon name="reset" />
            </button>
          )}
        </Row>
      )}
    </Section>

    {/* Conexão Direta Web Bluetooth (BLE) */}
    <Section
      title="Conexão Bluetooth Direta"
      footer={
        watch.bleSupported
          ? 'Use "Buscar Redmi / Xiaomi / Samsung" para listar relógios próximos via Web Bluetooth, ou "Sensor de Batimentos" se a transmissão de FC estiver ativa.'
          : 'Este navegador não libera Bluetooth direto (ex.: Safari no iPhone). Use o Chrome no Android/PC ou iguale os dados do visor abaixo.'
      }
    >
      <Row
        icon="bolt"
        iconTint="var(--green)"
        title={watch.isConnecting ? 'Buscando aparelhos...' : 'Buscar Redmi / Xiaomi / Samsung (Bluetooth)'}
        subtitle="Lista dispositivos BLE próximos (Mi Band, Redmi Watch, Galaxy)"
        accessory="chevron"
        onClick={watch.isConnecting ? undefined : () => watch.connectBle(true, watch.connectedDeviceName)}
      />
      <Row
        icon="heart"
        iconTint="var(--red)"
        title="Conectar Sensor de Batimentos (BLE FC)"
        subtitle="Para relógios e cintas transmitindo frequência cardíaca padrão (0x180D)"
        accessory="chevron"
        onClick={watch.isConnecting ? undefined : () => watch.connectBle(false, watch.connectedDeviceName)}
      />
    </Section>

    {/* Selecionar Marca do Relógio */}
    <Section
      title="Selecionar Marca do Relógio"
      footer="Escolha o seu modelo para abrir o ajuste fiel com os números exibidos no visor do seu relógio."
    >
      {WATCH_PRESETS.map(brand => {
        const active = watch.isConnected && watch.connectedDeviceName === brand
        return (
          <Row
            key={brand}
            icon="watch"
            iconTint={active ? 'var(--green)' : 'var(--blue)'}
            title={brand}
            subtitle={active ? 'Modelo selecionado' : 'Toque para selecionar'}
            accessory={active ? 'check' : 'chevron'}
            onClick={() => {
              watch.connectBrandPreset(brand)
              seedDraftsFromWatch()
              setEditingMetrics(true)
              useUI.getState().toast(`${brand} selecionado`)
            }}
          />
        )
      })}
    </Section>

    {/* Igualar Dados com o Visor do Relógio */}
    <Section title="Igualar Dados com o Visor do Relógio">
      <Row
        icon="flame"
        iconTint="var(--orange)"
        title="Calorias no visor"
        subtitle={
          watch.activeCaloriesKcal > 0 && watch.activeCaloriesKcal !== watch.dailyCaloriesKcal
            ? `Ativas ${Math.round(watch.activeCaloriesKcal)} kcal`
            : undefined
        }
        value={watch.dailyCaloriesKcal > 0 ? `${Math.round(watch.dailyCaloriesKcal)} kcal` : '--'}
      />
      <Row
        icon="heart"
        iconTint="var(--red)"
        title="Batimentos / Repouso"
        value={liveBpm > 0 ? `${liveBpm} BPM` : '--'}
      />
      <Row
        icon="figureRun"
        iconTint="var(--green)"
        title="Passos hoje"
        value={watch.stepsToday > 0 ? watch.stepsToday.toLocaleString('pt-BR') : '--'}
      />
      <Row
        icon="moon"
        iconTint="var(--indigo)"
        title="Sono"
        value={formatSleep(watch.sleepHours)}
      />
      <Row
        icon="heart"
        iconTint="var(--red)"
        title="Oxigenação (SpO2)"
        value={watch.spo2Percent > 0 ? `${watch.spo2Percent}%` : '--%'}
      />
      <Row
        icon="pencil"
        iconTint="var(--grey)"
        title={editingMetrics ? 'Fechar edição' : 'Igualar dados ao visor do relógio'}
        accessory="chevron"
        onClick={() => {
          if (!editingMetrics) seedDraftsFromWatch()
          setEditingMetrics(v => !v)
        }}
      />
      {editingMetrics && (
        <form onSubmit={saveMetrics} style={{ padding: '12px 16px', display: 'grid', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>Calorias no visor (kcal)</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Ex: 420"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={dailyKcalDraft}
                onChange={e => setDailyKcalDraft(e.target.value)}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>Batimentos (BPM)</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="235"
                placeholder="Ex: 72"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={bpmDraft}
                onChange={e => setBpmDraft(e.target.value)}
              />
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>Passos</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Ex: 5840"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={stepsDraft}
                onChange={e => setStepsDraft(e.target.value)}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>Sono (h / min)</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="24"
                  placeholder="h"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={sleepHDraft}
                  onChange={e => setSleepHDraft(e.target.value)}
                  aria-label="Horas de sono"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="59"
                  placeholder="min"
                  className="field"
                  style={{ width: '100%', minWidth: 0 }}
                  value={sleepMDraft}
                  onChange={e => setSleepMDraft(e.target.value)}
                  aria-label="Minutos de sono"
                />
              </div>
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>SpO2 (%)</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="100"
                placeholder="Ex: 98"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={spo2Draft}
                onChange={e => setSpo2Draft(e.target.value)}
              />
            </label>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Button type="submit" variant="primary" size="sm" style={{ flex: 1 }}>
              Salvar igual ao relógio
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleResetAll}>
              Zerar tudo
            </Button>
          </div>
        </form>
      )}
    </Section>

    {/* Guia Prático em Português por Marca */}
    <Section title="Como ativar os batimentos ao vivo no relógio">
      <Row
        icon="info"
        iconTint="var(--orange)"
        title="Redmi e Xiaomi (Mi Fitness / Zepp Life)"
        subtitle="No app Mi Fitness ou nas configurações do relógio, ative 'Compartilhamento de frequência cardíaca' ou 'Transmitir FC' (Broadcast HR) antes de buscar."
      />
      <Row
        icon="info"
        iconTint="var(--blue)"
        title="Samsung (Galaxy Watch / Galaxy Fit)"
        subtitle="No Galaxy Wearable / Samsung Health ative 'Compartilhar frequência cardíaca com dispositivos externos' ou abra o app Wear OS integrado abaixo."
      />
    </Section>

    {onClose && (
      <div style={{ marginTop: 8 }}>
        <Button variant="primary" onClick={onClose}>Concluir</Button>
      </div>
    )}
  </>
}

export function openSmartwatchSheet () {
  return useUI.getState().openSheet(close => (
    <>
      <h3>Conectar Smartwatch</h3>
      <p className="muted small" style={{ marginTop: 0, marginBottom: 14 }}>
        Redmi, Xiaomi Mi Band, Samsung Galaxy Watch, Amazfit e Garmin.
      </p>
      <SmartwatchBleCard onClose={close} />
    </>
  ))
}
