import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { getGrades, getSubjects, getLessons } from '../lib/api'

const LEVELS = [
  { key: 'basic', label: '🟢 أساسي', desc: 'تأسيس المفاهيم' },
  { key: 'mid', label: '🟡 متوسط', desc: 'تعميق الفهم' },
  { key: 'advanced', label: '🔵 متقدم', desc: 'تحدي المتفوقين' },
]

export default function NewWorksheet() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [grades, setGrades] = useState([])
  const [subjects, setSubjects] = useState([])
  const [lessons, setLessons] = useState([])
  const [gradeId, setGradeId] = useState(params.get('grade') || '')
  const [semester, setSemester] = useState(Number(params.get('semester') || 1))
  const [subjectId, setSubjectId] = useState(params.get('subject') || '')
  const [lessonId, setLessonId] = useState('')
  const [level, setLevel] = useState('mid')
  const [result, setResult] = useState(null) // {basic, mid, advanced}
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [savedMsg, setSavedMsg] = useState('')

  useEffect(() => { getGrades().then((g) => { setGrades(g); if (!gradeId && g.length) setGradeId(String(g[8]?.id || g[0].id)) }) }, [])
  useEffect(() => { if (gradeId) getSubjects(gradeId).then((s) => { setSubjects(s); if (s.length && !s.find(x => String(x.id) === subjectId)) setSubjectId(String(s[0].id)) }) }, [gradeId])
  useEffect(() => { if (subjectId) getLessons(subjectId, semester).then((l) => { setLessons(l); setLessonId(l.length ? String(l[0].id) : '') }) }, [subjectId, semester])

  const lesson = lessons.find((l) => String(l.id) === lessonId)
  const grade = grades.find((g) => String(g.id) === gradeId)
  const subject = subjects.find((s) => String(s.id) === subjectId)

  async function generate() {
    setBusy(true); setError(''); setResult(null); setSavedMsg('')
    try {
      const { data, error } = await supabase.functions.invoke('generate-worksheet', {
        body: { grade: grade?.name, semester, subject: subject?.name, lesson: lesson?.title, unit: lesson?.unit },
      })
      if (error) throw error
      if (!data?.worksheets) throw new Error(data?.error || 'تعذر التوليد')
      setResult(data.worksheets)
    } catch (e) {
      setError('تعذر التوليد الآن: ' + (e.message || '') + ' — تأكد من ضبط مفتاح Gemini في الخادم.')
    } finally { setBusy(false) }
  }

  async function save(status) {
    if (!user || !result) return
    const rows = LEVELS.filter((l) => result[l.key]).map((l) => ({
      teacher_id: user.id, lesson_id: lessonId || null, level: l.key, content: result[l.key], status,
    }))
    const { error } = await supabase.from('worksheets').insert(rows)
    if (error) setError(error.message)
    else setSavedMsg(status === 'approved' ? '✅ اعتُمدت الملزمة وأصبحت متاحة للطلاب' : '💾 حُفظت كمسودة في حسابك')
  }

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/teacher/dashboard" className="chip">← لوحة المعلم</Link>
        <span className="chip mr-auto">📚 مولّد الملازم</span>
      </header>

      <h2 className="mt-8 text-3xl font-black">إنشاء <span className="grad-text">ملزمة جديدة</span></h2>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div><div className="fdd-label">الصف</div>
          <select className="fdd" value={gradeId} onChange={(e) => setGradeId(e.target.value)}>{grades.map((g) => <option key={g.id} value={g.id}>الصف {g.name}</option>)}</select></div>
        <div><div className="fdd-label">الفصل الدراسي</div>
          <select className="fdd" value={semester} onChange={(e) => setSemester(Number(e.target.value))}><option value={1}>الأول</option><option value={2}>الثاني</option></select></div>
        <div><div className="fdd-label">المادة</div>
          <select className="fdd" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div><div className="fdd-label">الدرس</div>
          <select className="fdd" value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
            {lessons.length === 0 && <option value="">— لا دروس مسجلة لهذه المادة بعد —</option>}
            {lessons.map((l) => <option key={l.id} value={l.id}>{l.unit ? l.unit + ': ' : ''}{l.title}</option>)}
          </select></div>
      </div>

      <button className="btn-gold mt-6 p-5 text-2xl w-full" onClick={generate} disabled={busy || !lesson}>
        {busy ? '⏳ يولّد بالذكاء الاصطناعي…' : '✨ ولّد الملزمة (3 مستويات)'}
      </button>
      {error && <p className="mt-4 text-center font-bold" style={{ color: '#fca5a5' }}>{error}</p>}

      {result && (
        <>
          <div className="mt-6 flex gap-2">
            {LEVELS.map((l) => (
              <button key={l.key} className={`tab ${level === l.key ? 'active' : ''}`} onClick={() => setLevel(l.key)}>{l.label}</button>
            ))}
          </div>
          <div className="glass-strong mt-4 p-6" style={{ whiteSpace: 'pre-wrap' }}>
            <h3 className="text-xl font-black mb-3">{LEVELS.find((l) => l.key === level)?.label} — {LEVELS.find((l) => l.key === level)?.desc}</h3>
            <p className="font-semibold leading-loose" style={{ color: '#e9d5ff' }}>{result[level]?.text || result[level] || '—'}</p>
          </div>
          <p className="mt-4 text-center font-bold" style={{ color: '#fde68a' }}>⚠️ محتوى مولّد بالذكاء الاصطناعي: راجعه ثم اعتمده قبل وصوله للطلاب</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <button className="tab" onClick={() => window.print()}>📄 طباعة / PDF</button>
            <button className="tab" onClick={() => save('draft')}>💾 حفظ مسودة</button>
            <button className="tab active" onClick={() => save('approved')}>✅ اعتماد ونشر</button>
          </div>
          {savedMsg && <p className="mt-4 text-center font-black text-xl" style={{ color: '#86efac' }}>{savedMsg}</p>}
        </>
      )}
    </div>
  )
}
