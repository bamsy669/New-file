import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'

const ADMIN_EMAIL = 'bajsaltastanov@gmail.com'
const ADMIN_PASSWORD = 'baisal0809'
const ADMIN_SESSION_KEY = 'auto-parts-admin-session'
const ADMIN_REMEMBER_KEY = 'auto-parts-admin-remember'
const ADMIN_EMAIL_KEY = 'auto-parts-admin-email'

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const submit = event => {
    event.preventDefault()

    if (email.trim().toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      setError('Gmail же пароль туура эмес.')
      return
    }

    sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated')
    onSuccess()
  }

  return <main className="grid min-h-screen place-items-center bg-[#111111] px-4 text-white">
    <form onSubmit={submit} className="w-full max-w-[420px] border border-neutral-700 bg-[#171717] p-6 shadow-2xl md:p-8">
      <div className="mb-8"><p className="mb-3 text-[10px] font-extrabold tracking-[3px] text-neutral-500">AUTO PARTS</p><h1 className="font-display text-3xl font-semibold uppercase">Админ кирүү</h1></div>

      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Gmail
        <div className="mt-2 flex h-12 items-center gap-3 border border-neutral-700 bg-[#111111] px-3"><Mail className="h-4 w-4 text-neutral-500" /><input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="bajsaltastanov@gmail.com" required autoComplete="username" className="h-full w-full border-0 bg-transparent text-sm text-white outline-none placeholder:text-neutral-600" /></div>
      </label>

      <label className="mt-5 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Пароль
        <div className="mt-2 flex h-12 items-center gap-3 border border-neutral-700 bg-[#111111] px-3"><LockKeyhole className="h-4 w-4 text-neutral-500" /><input type={showPassword ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="Пароль" required autoComplete="current-password" className="h-full w-full border-0 bg-transparent text-sm text-white outline-none" /><button type="button" onClick={() => setShowPassword(current => !current)} className="grid h-8 w-8 shrink-0 place-items-center" aria-label={showPassword ? 'Парольду жашыруу' : 'Парольду көрүү'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
      </label>

      {error && <p className="mt-4 border-l-2 border-white px-3 py-2 text-xs text-neutral-300">{error}</p>}

      <button type="submit" className="mt-6 h-[52px] w-full bg-white text-xs font-extrabold uppercase text-ink">Кирүү</button>
    </form>
  </main>
}

export function clearAdminSession() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY)
  localStorage.removeItem(ADMIN_SESSION_KEY)
}

export function hasAdminSession() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated'
}
