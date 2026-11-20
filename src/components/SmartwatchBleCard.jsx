import { useState } from 'react'
import { Section, Row, Button } from './ui.jsx'
import Icon from './Icon.jsx'
import { useUI } from '../store/useUI.js'
import {
  WATCH_PRESETS,
  getHeartRateZone,
  useSmartwatchBle,
} from '../lib/smartwatch-ble.js'

export default function SmartwatchBleCard ({ compact = false, onClose }) {
  const watch = useSmartwatchBle()
  const zone = getHeartRateZone(watch.currentBpm)
  const [editingMetrics, setEditingMetrics] = useState(false)
  const [dailyKcalDraft, setDailyKcalDraft] = useState(() => String(Math.round(watch.dailyCaloriesKcal ?? 2180)))
  const [rhrDraft, setRhrDraft] = useState(() => String(watch.restingBpm ?? 64))
  const [stepsDraft, setStepsDraft] = useState(() => String(watch.stepsToday ?? 0))
  const [sleepDraft, setSleepDraft] = useState(() => String(watch.sleepHours ?? 7.5))
  const [spo2Draft, setSpo2Draft] = useState(() => String(watch.spo2Percent ?? 98))

  const saveMetrics = e => {
    e.preventDefault()
    watch.updateDailyMetrics({
      dailyCaloriesKcal: Math.max(0, parseInt(dailyKcalDraft, 10) || 0),
      restingBpm: Math.max(30, Math.min(180, parseInt(rhrDraft, 10) || 64)),
      stepsToday: Math.max(0, parseInt(stepsDraft, 10) || 0),
      sleepHours: Math.max(0, Math.min(24, parseFloat(sleepDraft) || 0)),
      spo2Percent: Math.max(70, Math.min(100, parseInt(spo2Draft, 10) || 98)),
    })
    setEditingMetrics(false)
    useUI.getState().toast('Métricas do relógio atualizadas')
  }

  return <>
    {/* Cartão de Status Ao Vivo */}
    <Section
      title="Status do Relógio"
      footer={
        watch.connectionError
          ? <span style={{ color: 'var(--red)' }}>{watch.connectionError}</span>
          : watch.statusNote || (watch.isConnected
            ? 'Os batimentos são exibidos ao vivo no topo da tela durante o treino e gravados nas suas séries.'
            : 'Conecte seu Redmi, Xiaomi ou Samsung via Bluetooth para acompanhar batimentos (BPM) e calorias ao vivo.')
      }
    >
      <Row
        icon={watch.isConnected ? 'heart' : 'watch'}
        iconTint={watch.isConnected ? 'var(--red)' : 'var(--grey)'}
        title={watch.isConnected ? watch.connectedDeviceName : 'Nenhum relógio conectado'}
        subtitle={
          watch.isConnected
            ? `${zone.label}${watch.batteryPercent != null ? ` · Bateria ${watch.batteryPercent}%` : ''}`
            : 'Toque abaixo para buscar seu relógio'
        }
        value={watch.isConnected && watch.currentBpm > 0 ? `${watch.currentBpm} BPM` : undefined}
      >
        {watch.isConnected && (
          <Button size="sm" variant="tinted" onClick={watch.disconnectWatch}>
            Desconectar
          </Button>
        )}
      </Row>

      {watch.isConnected && (
        <>
          <Row
            icon="flame"
            iconTint="var(--orange)"
            title="Resumo da sessão"
            subtitle={`Média ${watch.avgBpm || '--'} BPM · Pico ${watch.maxBpm || '--'} BPM`}
            value={`${Math.round(watch.sessionCaloriesKcal)} kcal`}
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
        </>
      )}
    </Section>

    {/* Conexão Direta Web Bluetooth (BLE) */}
    <Section
      title="Conexão Bluetooth Direta"
      footer={
        watch.bleSupported
          ? 'Use "Buscar Redmi / Xiaomi / Samsung" para listar qualquer relógio próximo, ou "Sensor de Batimentos" se a transmissão de FC já estiver ligada.'
          : 'Este navegador não libera Bluetooth direto (ex.: Safari no iPhone). Use o Chrome no Android/PC ou o pareamento rápido abaixo.'
      }
    >
      <Row
        icon="bolt"
        iconTint="var(--green)"
        title={watch.isConnecting ? 'Buscando aparelhos...' : 'Buscar Redmi / Xiaomi / Samsung (Bluetooth)'}
        subtitle="Lista dispositivos BLE próximos (inclui Mi Band, Redmi Watch e Galaxy)"
        accessory="chevron"
        onClick={watch.isConnecting ? undefined : () => watch.connectBle(true)}
      />
      <Row
        icon="heart"
        iconTint="var(--red)"
        title="Conectar Sensor de Batimentos (BLE FC)"
        subtitle="Para relógios e cintas transmitindo frequência cardíaca padrão (0x180D)"
        accessory="chevron"
        onClick={watch.isConnecting ? undefined : () => watch.connectBle(false)}
      />
    </Section>

    {/* Pareamento Rápido por Marca */}
    <Section
      title="Pareamento Rápido por Marca"
      footer="Selecione seu modelo para ativar o painel de batimentos, zonas cardíacas e estimativa calórica imediatamente."
    >
      {WATCH_PRESETS.map(brand => {
        const active = watch.isConnected && watch.connectedDeviceName === brand
        return (
          <Row
            key={brand}
            icon="watch"
            iconTint={active ? 'var(--green)' : 'var(--blue)'}
            title={brand}
            subtitle={active ? 'Sincronização ativa' : 'Toque para conectar'}
            accessory={active ? 'check' : 'chevron'}
            onClick={() => {
              watch.connectBrandPreset(brand)
              useUI.getState().toast(`${brand} conectado`)
            }}
          />
        )
      })}
    </Section>

    {/* Métricas Diárias do Relógio */}
    <Section title="Métricas Diárias do Corpo">
      <Row
        icon="flame"
        iconTint="var(--orange)"
        title="Calorias gastas hoje"
        subtitle={`Ativas ${Math.round(watch.activeCaloriesKcal || 0)} kcal`}
        value={`${Math.round(watch.dailyCaloriesKcal || 0)} kcal`}
      />
      <Row
        icon="heart"
        iconTint="var(--red)"
        title="FC de repouso"
        value={`${watch.restingBpm || 64} BPM`}
      />
      <Row
        icon="figureRun"
        iconTint="var(--green)"
        title="Passos hoje"
        value={String(watch.stepsToday)}
      />
      <Row
        icon="moon"
        iconTint="var(--indigo)"
        title="Sono"
        value={`${watch.sleepHours} h`}
      />
      <Row
        icon="heart"
        iconTint="var(--red)"
        title="Oxigenação (SpO2)"
        value={`${watch.spo2Percent}%`}
      />
      <Row
        icon="pencil"
        iconTint="var(--grey)"
        title={editingMetrics ? 'Fechar edição' : 'Atualizar calorias, sono e passos'}
        accessory="chevron"
        onClick={() => {
          setDailyKcalDraft(String(Math.round(watch.dailyCaloriesKcal ?? 2180)))
          setRhrDraft(String(watch.restingBpm ?? 64))
          setStepsDraft(String(watch.stepsToday ?? 0))
          setSleepDraft(String(watch.sleepHours ?? 7.5))
          setSpo2Draft(String(watch.spo2Percent ?? 98))
          setEditingMetrics(v => !v)
        }}
      />
      {editingMetrics && (
        <form onSubmit={saveMetrics} style={{ padding: '12px 16px', display: 'grid', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>Calorias hoje (kcal)</span>
              <input
                type="number"
                inputMode="numeric"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={dailyKcalDraft}
                onChange={e => setDailyKcalDraft(e.target.value)}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>FC Repouso (BPM)</span>
              <input
                type="number"
                inputMode="numeric"
                min="30"
                max="180"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={rhrDraft}
                onChange={e => setRhrDraft(e.target.value)}
              />
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>Passos</span>
              <input
                type="number"
                inputMode="numeric"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={stepsDraft}
                onChange={e => setStepsDraft(e.target.value)}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>Sono (h)</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={sleepDraft}
                onChange={e => setSleepDraft(e.target.value)}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>SpO2 (%)</span>
              <input
                type="number"
                inputMode="numeric"
                min="70"
                max="100"
                className="field"
                style={{ width: '100%', minWidth: 0 }}
                value={spo2Draft}
                onChange={e => setSpo2Draft(e.target.value)}
              />
            </label>
          </div>
          <Button type="submit" variant="primary" size="sm">Salvar métricas</Button>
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
      <SmartwatchBleCard compact onClose={close} />
    </>
  ))
}
