import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function TeacherLogin() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.user) {
          await supabase.from('profiles').upsert({ id: data.user.id, name })
        }
      }
      navigate('/teacher/dashboard')
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'بيانات الدخول غير صحيحة' : err.message)
    } finally { setBusy(false) }
  }

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/" className="w-[60px] h-[60px] rounded-[18px] flex items-center justify-center text-3xl"
              style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)' }}>🎓</Link>
        <div>
          <h1 className="text-xl font-black">منصة فهمي التعليمية</h1>
          <p className="text-xs font-semibold" style={{ color: '#c4b5fd' }}>دخول المعلم</p>
        </div>
      </header>

      <form onSubmit={submit} className="glass-strong mt-14 p-8 flex flex-col gap-5">
        <h2 className="text-3xl font-black text-center">{mode === 'login' ? 'أهلًا بعودتك 👋' : 'حساب معلم جديد'}</h2>
        {mode === 'signup' && (
          <input className="fdd" style={{ textAlign: 'right' }} placeholder="اسمك (مثال: أ. عبد الرحمن)"
                 value={name} onChange={(e) => setName(e.target.value)} required />
        )}
        <input className="fdd" style={{ textAlign: 'right' }} type="email" dir="ltr" placeholder="بريدك الإلكتروني"
               value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="fdd" style={{ textAlign: 'right' }} type="password" dir="ltr" placeholder="كلمة المرور (6 أحرف فأكثر)"
               value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        {error && <p className="text-center font-bold" style={{ color: '#fca5a5' }}>{error}</p>}
        <button className="btn-gold p-4 text-2xl" disabled={busy}>{busy ? '...' : mode === 'login' ? 'دخول' : 'إنشاء الحساب'}</button>
        <button type="button" className="font-bold" style={{ color: '#5eead4' }}
                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'ليس لديك حساب؟ أنشئ واحدًا' : 'لديك حساب؟ سجّل دخولك'}
        </button>
      </form>
    </div>
  )
}
