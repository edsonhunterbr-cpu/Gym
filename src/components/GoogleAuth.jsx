import { useState } from 'react'
import { useStore, hasData } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { askAddDeviceData } from '../sheets.jsx'
import { copyText } from '../lib/clipboard.js'
import { Button, Row, TextField } from './ui.jsx'
import {
  clearGoogleClientId,
  getGoogleClientId,
  googleLinkAccount,
  googleLogin,
  googleUnlinkAccount,
  hasGoogleClientId,
  setGoogleClientId,
} from '../lib/google-auth.js'

export function GoogleMark ({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z" />
      <path fill="#34A853" d="M3.6 7.4l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5c-3.7 0-6.9 2.1-8.4 4.9z" />
      <path fill="#FBBC05" d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.5 3.1 4.8 5.4 8.8 5.4z" />
      <path fill="#4285F4" d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.3-1.1 2.4-2.1 3.1l3 2.4c1.8-1.6 2.8-4 2.8-7.8z" />
    </svg>
  )
}

async function completeGoogleSignIn ({ user, isNew }, onDone) {
  const st = useStore.getState()
  if (isNew) {
    st.setUser(user)
    if (hasData(useStore.getState().S)) {
      await st.pushState()
      useUI.getState().toast(`Conta Google conectada e dados salvos para ${user.name}!`)
    } else {
      await st.pullState()
      useUI.getState().toast(`Bem-vindo, ${user.name}!`)
    }
  } else {
    st.setUser(user, { adopt: true })
    await st.adoptProfile(askAddDeviceData)
    useUI.getState().toast(`Bem-vindo de volta, ${user.name}!`)
  }
  onDone?.(user)
}

export function openGoogleSetupSheet ({ onSaved } = {}) {
  useUI.getState().openSheet(close => <GoogleSetupSheet close={close} onSaved={onSaved} />)
}

function GoogleSetupSheet ({ close, onSaved }) {
  const [clientId, setClientId] = useState(() => getGoogleClientId())
  const [err, setErr] = useState(null)
  const origins = [
    'https://edson-treino.vercel.app',
    'https://gym-pro-edson.vercel.app',
    'https://localhost',
  ]

  const save = e => {
    e.preventDefault()
    try {
      const saved = setGoogleClientId(clientId)
      setErr(null)
      close()
      useUI.getState().toast('Client ID do Google salvo!')
      onSaved?.(saved)
    } catch (error) {
      setErr(error?.message || 'Client ID inválido.')
    }
  }

  return (
    <>
      <div className="row" style={{ gap: 8, marginBottom: 8 }}>
        <GoogleMark size={22} />
        <h3 style={{ margin: 0 }}>Configurar Login com Google</h3>
      </div>
      <div className="muted small" style={{ marginBottom: 12, lineHeight: 1.45 }}>
        Para ativar o botão oficial do Google no seu app, crie um <strong>ID do cliente OAuth (Aplicativo da Web)</strong> no{' '}
        <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer">
          Google Cloud Console
        </a>{' '}
        e adicione estas <strong>Origens JavaScript autorizadas</strong>:
      </div>
      <div
        className="small"
        style={{
          background: 'var(--surface-2)',
          borderRadius: 10,
          padding: '8px 10px',
          marginBottom: 12,
          display: 'grid',
          gap: 4,
          wordBreak: 'break-all',
        }}
      >
        {origins.map(o => (
          <button
            key={o}
            type="button"
            style={{ textAlign: 'left', color: 'var(--acc-ink)', fontSize: 'var(--fs-caption)' }}
            onClick={async () => {
              if (await copyText(o)) useUI.getState().toast(`Copiado: ${o}`)
            }}
          >
            {o} (toque para copiar)
          </button>
        ))}
      </div>
      <form onSubmit={save} noValidate>
        <TextField
          value={clientId}
          onChange={e => setClientId(e.target.value)}
          placeholder="1234567890-xxxxx.apps.googleusercontent.com"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        {err && <div className="small" role="alert" style={{ color: 'var(--red)', marginTop: 8 }}>{err}</div>}
        <div style={{ height: 12 }} />
        <Button type="submit" variant="primary">Salvar e continuar com Google</Button>
      </form>
      {hasGoogleClientId() && (
        <>
          <div style={{ height: 8 }} />
          <Button
            type="button"
            variant="ghost"
            className="dim"
            onClick={() => {
              clearGoogleClientId()
              setClientId('')
              useUI.getState().toast('Client ID removido')
            }}
          >
            Limpar Client ID salvo
          </Button>
        </>
      )}
    </>
  )
}

export function GoogleSignInButton ({ onDone, variant = 'plain' }) {
  const [busy, setBusy] = useState(false)

  const startGoogle = async () => {
    if (busy) return
    if (!hasGoogleClientId()) {
      openGoogleSetupSheet({
        onSaved: () => { void runLogin() },
      })
      return
    }
    await runLogin()
  }

  const runLogin = async () => {
    setBusy(true)
    try {
      const res = await googleLogin()
      await completeGoogleSignIn(res, onDone)
    } catch (e) {
      if (e?.code === 'google-not-configured') {
        openGoogleSetupSheet({ onSaved: () => { void runLogin() } })
      } else {
        useUI.getState().toast(e?.message || 'Não foi possível entrar com o Google.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      disabled={busy}
      onClick={startGoogle}
      style={{ gap: 10 }}
    >
      <GoogleMark size={18} />
      <span>{busy ? 'Conectando ao Google…' : 'Continuar com o Google'}</span>
    </Button>
  )
}

export function GoogleAccountRow () {
  const user = useStore(s => s.user)
  const setUser = useStore(s => s.setUser)
  const [busy, setBusy] = useState(false)
  const toast = m => useUI.getState().toast(m)

  const linkExisting = async () => {
    if (busy) return
    if (!hasGoogleClientId()) {
      openGoogleSetupSheet({ onSaved: () => { void linkExisting() } })
      return
    }
    setBusy(true)
    try {
      const res = await googleLinkAccount()
      if (res?.user) setUser(res.user)
      toast(`Conta Google vinculada (${res.user?.email})!`)
    } catch (e) {
      toast(e?.message || 'Não foi possível vincular sua conta Google.')
    } finally {
      setBusy(false)
    }
  }

  const signInGuest = async () => {
    if (busy) return
    if (!hasGoogleClientId()) {
      openGoogleSetupSheet({ onSaved: () => { void signInGuest() } })
      return
    }
    setBusy(true)
    try {
      const res = await googleLogin()
      await completeGoogleSignIn(res)
    } catch (e) {
      toast(e?.message || 'Não foi possível entrar com o Google.')
    } finally {
      setBusy(false)
    }
  }

  const unlink = async () => {
    if (busy) return
    setBusy(true)
    try {
      const res = await googleUnlinkAccount()
      if (res?.user) setUser(res.user)
      toast('Conta Google desvinculada.')
    } catch (e) {
      toast(e?.message || 'Não foi possível desvincular.')
    } finally {
      setBusy(false)
    }
  }

  if (!user) {
    return (
      <Row
        icon="globe"
        iconTint="var(--blue)"
        title="Entrar com o Google"
        subtitle={hasGoogleClientId() ? 'Use sua conta Google mantendo os treinos salvos aqui.' : 'Toque para configurar seu Client ID Google e entrar.'}
        accessory="chevron"
        onClick={busy ? undefined : signInGuest}
      />
    )
  }

  if (user.googleLinked) {
    return (
      <>
        <Row
          icon="globe"
          iconTint="var(--green)"
          title="Conta Google vinculada"
          subtitle={user.email || 'Conectada para login rápido'}
        >
          <Button size="xs" variant="plain" className="tr-danger" disabled={busy} onClick={unlink}>
            Desvincular
          </Button>
        </Row>
        <Row
          icon="gear"
          iconTint="var(--grey)"
          title="Client ID do Google"
          subtitle={hasGoogleClientId() ? 'Configurado neste dispositivo' : 'Não configurado'}
          accessory="chevron"
          onClick={() => openGoogleSetupSheet()}
        />
      </>
    )
  }

  return (
    <>
      <Row
        icon="globe"
        iconTint="var(--blue)"
        title="Vincular conta Google"
        subtitle={busy ? 'Conectando ao Google…' : 'Entre com 1 toque usando sua conta Google.'}
        accessory="chevron"
        onClick={busy ? undefined : linkExisting}
      />
      <Row
        icon="gear"
        iconTint="var(--grey)"
        title="Client ID do Google"
        subtitle={hasGoogleClientId() ? 'Configurado neste dispositivo' : 'Configurar Client ID do Google Cloud'}
        accessory="chevron"
        onClick={() => openGoogleSetupSheet()}
      />
    </>
  )
}
