import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { copyText } from '../lib/clipboard.js'
import { Button, Row, Section, TextField } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import {
  PERSONAL_GOALS,
  decodePersonalPlan,
  encodePersonalInvite,
  removePersonalProfile,
  savePersonalProfile,
  whatsappShareUrl,
} from '../lib/personal-trainer.js'

export default function PersonalHub ({ embedded = false }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)

  const saved = S.personalTrainer || null
  const [name, setName] = useState(() => saved?.name || '')
  const [cref, setCref] = useState(() => saved?.cref || '')
  const [whatsapp, setWhatsapp] = useState(() => saved?.whatsapp || '')
  const [goal, setGoal] = useState(() => saved?.goal || 'Hipertrofia')
  const [planInput, setPlanInput] = useState('')

  useEffect(() => {
    setName(saved?.name || '')
    setCref(saved?.cref || '')
    setWhatsapp(saved?.whatsapp || '')
    setGoal(saved?.goal || 'Hipertrofia')
  }, [saved?.name, saved?.cref, saved?.whatsapp, saved?.goal])

  const handleSaveProfile = e => {
    e.preventDefault()
    if (!name.trim()) {
      toast('Digite o nome do seu Personal Trainer.')
      return
    }
    savePersonalProfile(update, { name, cref, whatsapp, goal })
    toast('Personal vinculado à sua conta!')
  }

  const handleRemoveProfile = () => {
    removePersonalProfile(update)
    setName('')
    setCref('')
    setWhatsapp('')
    setGoal('Hipertrofia')
    toast('Personal removido.')
  }

  const inviteUrl = encodePersonalInvite({
    studentName: user?.name || 'Atleta',
    trainerName: name.trim() || saved?.name || '',
    goal,
  })

  const inviteMessage = `Olá${name.trim() ? ` ${name.trim()}` : ''}! Te cadastrei como meu Personal no meu app de treino (objetivo: ${goal}).\n\nPor favor, monte minha ficha de treino por este link (abre direto no seu celular, sem precisar criar conta):\n${inviteUrl}`

  const handleOpenImport = () => {
    const raw = planInput.trim()
    if (!raw) return
    const decoded = decodePersonalPlan(raw)
    if (!decoded) {
      toast('Código ou link de treino inválido. Peça ao Personal para copiar novamente.')
      return
    }
    const urlMatch = /[?&#]plan=([A-Za-z0-9_%-]+)/.exec(raw)
    const token = urlMatch
      ? urlMatch[1]
      : encodeURIComponent(raw.toUpperCase().startsWith('OGP1:') ? raw.slice(5).trim() : raw)
    nav(`/personal-import?plan=${token}`)
  }

  const trainerRoutines = (S.routines || []).filter(r => r._by?.kind === 'trainer')

  const content = (
    <>
      {/* 1. Dados do Personal na conta */}
      <Section
        title={saved?.name ? `Seu Personal: ${saved.name}` : 'Inserir Personal Trainer'}
        footer="Cadastre seu Personal para montar fichas direto no seu aparelho ou enviar o link de criação para o celular dele."
      >
        <form onSubmit={handleSaveProfile} style={{ padding: '12px 14px', display: 'grid', gap: 10 }}>
          <label className="small muted" style={{ display: 'grid', gap: 4 }}>
            <span>Nome do Personal *</span>
            <TextField
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ex: Rodrigo Silva"
              maxLength={60}
            />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>CREF (opcional)</span>
              <TextField
                value={cref}
                onChange={e => setCref(e.target.value)}
                placeholder="Ex: 012345-G/SP"
                maxLength={24}
              />
            </label>
            <label className="small muted" style={{ display: 'grid', gap: 4 }}>
              <span>WhatsApp (opcional)</span>
              <TextField
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                placeholder="(11) 99999-9999"
                maxLength={24}
              />
            </label>
          </div>
          <div>
            <div className="small muted" style={{ marginBottom: 6 }}>Objetivo do treino</div>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {PERSONAL_GOALS.map(g => (
                <button
                  key={g}
                  type="button"
                  className={'chip nocap' + (goal === g ? ' on' : '')}
                  onClick={() => setGoal(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 2 }}>
            <Button type="submit" variant="primary" size="sm" icon="check" style={{ flex: 1 }}>
              {saved?.name ? 'Atualizar Personal' : 'Salvar Personal'}
            </Button>
            {saved?.name && (
              <Button type="button" variant="ghost" size="sm" onClick={handleRemoveProfile}>
                Remover
              </Button>
            )}
          </div>
        </form>
      </Section>

      {/* 2. Montar treino agora ou enviar link para o Personal */}
      <Section
        title="Montar treino na sua conta"
        footer="Se o Personal estiver com você, use 'Montar neste aparelho'. À distância, envie o link no WhatsApp: ele monta o treino no celular dele e devolve o link pronto."
      >
        <Row
          icon="dumbbell"
          iconTint="var(--acc)"
          title="Montar treino agora (neste aparelho)"
          subtitle="Para o Personal montar ou ajustar suas fichas direto no seu celular."
          accessory="chevron"
          onClick={() => nav('/personal-builder?mode=local')}
        />
        <Row
          icon="chat"
          iconTint="var(--green)"
          title="Enviar link para o Personal no WhatsApp"
          subtitle="Ele abre o montador no celular dele, sem precisar criar conta."
          accessory="chevron"
          onClick={() => window.open(whatsappShareUrl(whatsapp || saved?.whatsapp, inviteMessage), '_blank', 'noopener')}
        />
        <Row
          icon="link"
          iconTint="var(--blue)"
          title="Copiar link de convite para o Personal"
          subtitle="Cole onde preferir (WhatsApp, Instagram, Telegram)."
          accessory="chevron"
          onClick={async () => {
            if (await copyText(inviteUrl)) toast('Link para o Personal copiado!')
          }}
        />
      </Section>

      {/* 3. Receber código/link devolvido pelo Personal */}
      <Section
        title="Receber treino enviado pelo Personal"
        footer="Se o Personal enviou um link ou código OGP1, cole acima para conferir e aplicar na sua conta."
      >
        <div style={{ padding: '12px 14px', display: 'grid', gap: 10 }}>
          <TextField
            value={planInput}
            onChange={e => setPlanInput(e.target.value)}
            placeholder="Cole o link ou código OGP1:... aqui"
          />
          <Button
            variant="tinted"
            icon="clipboard"
            disabled={!planInput.trim()}
            onClick={handleOpenImport}
          >
            Visualizar e aplicar treino
          </Button>
        </div>
      </Section>

      {/* 4. Treinos montados pelo Personal */}
      {trainerRoutines.length > 0 && (
        <Section title="Fichas montadas pelo Personal">
          {trainerRoutines.map(r => (
            <Row
              key={r.id}
              icon="dumbbell"
              iconTint="var(--orange)"
              title={r.name}
              subtitle={`${r.ex.length} exercício(s) · por ${r._by?.name || 'Personal'}`}
              accessory="chevron"
              onClick={() => nav(`/plan/r/${r.id}`)}
            />
          ))}
        </Section>
      )}
    </>
  )

  if (embedded) return content

  return (
    <div className="narrow">
      <div className="hdr">
        <div className="row" style={{ gap: 10 }}>
          <button className="iconbtn" onClick={() => nav('/plan')} aria-label="Voltar">
            <Icon name="chevronLeft" />
          </button>
          <div>
            <h1>Personal Trainer</h1>
            <div className="sub">
              {saved?.name ? `${saved.name}${saved.cref ? ` · ${saved.cref}` : ''}` : 'Vincule seu Personal e monte seus treinos'}
            </div>
          </div>
        </div>
      </div>
      {content}
    </div>
  )
}
