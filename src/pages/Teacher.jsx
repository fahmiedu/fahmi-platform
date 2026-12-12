import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { getGrades, getSubjects, myWorksheets, myGames } from '../lib/api'

export default function Teacher() {
  const { session, user } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [grades, setGrades] = useState([])
  const [subjects, setSubjects] = useState([])
  const [gradeId, setGradeId] = useState('')
  const [semester, setSemester] = useState(1)
  const [subjectId, setSubjectId] = useState('')
  const [worksheets, setWorksheets] = useState([])
  const [games, setGames] = useState([])

  useEffect(() => {
    if (session === null) navigate('/teacher')
  }, [session])

  useEffect(() => {
    getGrades().then((g) => { setGrades(g); if (g.length) setGradeId(String(g[8]?.id || g[0].id)) })
  }, [])
  useEffect(() => {
    if (gradeId) getSubjects(gradeId).then((s) => { setSubjects(s); if (s.length) setSubjectId(String(s[0].id)) })
  }, [gradeId])
  useEffect(() => {
    if (user) {
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => setProfile(data))
      myWorksheets(user.id).then(setWorksheets)
      myGames(user.id).then(setGames)
    }
  }, [user])

  if (!user) return <div className="page"><p className="text-center mt-20 text-xl font-bold">…</p></div>

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/" className="w-[60px] h-[60px] rounded-[18px] flex items-center justify-center text-3xl"
              style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)' }}>🎓</Link>
        <div>
          <h1 className="text-xl font-black">منصة فهمي التعليمية</h1>
          <p className="text-xs font-semibold" style={{ color: '#c4b5fd' }}>لوحة المعلم</p>
        </div>
        <span className="chip mr-auto">{profile?.name || 'معلم'}</span>
      </header>

      <div className="glass mt-5 p-4 flex items-center gap-3 flex-wrap">
        <select className="fdd" style={{ width: 'auto' }} value={gradeId} onChange={(e) => setGradeId(e.target.value)}>
          {grades.map((g) => <option key={g.id} value={g.id}>الصف {g.name}</option>)}
        </select>
        <select className="fdd" style={{ width: 'auto' }} value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
          <option value={1}>الفصل الأول</option>
          <option value={2}>الفصل الثاني</option>
        </select>
        <select className="fdd" style={{ width: 'auto' }} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <h2 className="mt-8 text-3xl font-black">أهلًا <span className="grad-text">{profile?.name || 'بك'}</span> 👋</h2>

      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="glass p-4"><b className="block text-3xl" style={{ color: '#fbbf24' }}>{worksheets.length}</b><span className="text-sm font-bold" style={{ color: '#ddd6fe' }}>ملزمة</span></div>
        <div className="glass p-4"><b className="block text-3xl" style={{ color: '#fbbf24' }}>{games.length}</b><span className="text-sm font-bold" style={{ color: '#ddd6fe' }}>لعبة</span></div>
        <div className="glass p-4"><b className="block text-3xl" style={{ color: '#fbbf24' }}>0</b><span className="text-sm font-bold" style={{ color: '#ddd6fe' }}>جلسة</span></div>
      </div>

      <h3 className="mt-8 text-xl font-black" style={{ color: '#fde68a' }}>⚡ إجراءات سريعة</h3>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <Link to={`/teacher/worksheet/new?grade=${gradeId}&semester=${semester}&subject=${subjectId}`} className="glass p-5 block">
          <span className="text-3xl">📚</span><h4 className="mt-2 text-lg font-extrabold">مولّد الملازم</h4>
          <p className="text-sm font-semibold" style={{ color: '#d8ccff' }}>ثلاثة مستويات لكل درس بضغطة واحدة</p>
        </Link>
        <Link to={`/teacher/games/new?grade=${gradeId}&semester=${semester}&subject=${subjectId}`} className="glass p-5 block">
          <span className="text-3xl">🕹️</span><h4 className="mt-2 text-lg font-extrabold">استوديو الألعاب</h4>
          <p className="text-sm font-semibold" style={{ color: '#d8ccff' }}>قوالب جاهزة من محتوى درسك</p>
        </Link>
        <Link to="/teacher/session/new" className="glass p-5 block"><span className="text-3xl">⚡</span><h4 className="mt-2 text-lg font-extrabold">جلسة جماعية</h4><p className="text-sm font-semibold" style={{ color: '#d8ccff' }}>منافسة حية بكود دخول ونتائج لحظية</p></Link>
        <Link to={`/teacher/papers/new?grade=${gradeId}&semester=${semester}&subject=${subjectId}`} className="glass p-5 block"><span className="text-3xl">🏫</span><h4 className="mt-2 text-lg font-extrabold">رفع ورقة مراجعة</h4><p className="text-sm font-semibold" style={{ color: '#d8ccff' }}>حوّل أوراق مدرستك لتدريب تفاعلي مصحح آليًا</p></Link>
      </div>

      <h3 className="mt-8 text-xl font-black" style={{ color: '#fde68a' }}>🕒 آخر ملازمك</h3>
      <div className="mt-4 flex flex-col gap-3">
        {worksheets.length === 0 && <p className="font-semibold" style={{ color: '#c4b5fd' }}>لا ملازم بعد — أنشئ أول ملزمة من «مولّد الملازم».</p>}
        {worksheets.map((w) => (
          <div key={w.id} className="glass p-4 flex items-center gap-3">
            <div className="flex-1">
              <b className="text-lg">{w.lessons?.title || 'ملزمة'} — {w.level === 'basic' ? '🟢 أساسي' : w.level === 'mid' ? '🟡 متوسط' : '🔵 متقدم'}</b>
            </div>
            <span className="chip" style={{ color: w.status === 'approved' ? '#86efac' : '#fde68a' }}>{w.status === 'approved' ? 'معتمدة' : 'مسودة'}</span>
          </div>
        ))}
      </div>

      <button className="mt-8 font-bold" style={{ color: '#fca5a5' }}
              onClick={() => supabase.auth.signOut().then(() => navigate('/'))}>تسجيل الخروج</button>
    </div>
  )
}
