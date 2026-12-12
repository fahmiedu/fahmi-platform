import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { getGrades, getSubjects, getLessons, makeCode } from '../lib/api'

const TEMPLATES = [
  { key: 'race', icon: '🏁', name: 'سباق الأسئلة' },
  { key: 'tf', icon: '✅', name: 'صواب أم خطأ' },
  { key: 'match', icon: '🎯', name: 'المطابقة' },
  { key: 'wheel', icon: '🎡', name: 'العجلة الدوارة' },
  { key: 'cards', icon: '🃏', name: 'البطاقات' },
  { key: 'blanks', icon: '✍️', name: 'ملء الفراغات' },
]

export default function GameStudio() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [grades, setGrades] = useState([]); const [subjects, setSubjects] = useState([]); const [lessons, setLessons] = useState([])
  const [gradeId, setGradeId] = useState(params.get('grade') || '')
  const [semester, setSemester] = useState(Number(params.get('semester') || 1))
  const [subjectId, setSubjectId] = useState(params.get('subject') || '')
  const [lessonId, setLessonId] = useState('')
  const [template, setTemplate] = useState('race')
  const [questions, setQuestions] = useState([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [shareCode, setShareCode] = useState('')

  useEffect(() => { getGrades().then((g) => { setGrades(g); if (!gradeId && g.length) setGradeId(String(g[8]?.id || g[0].id)) }) }, [])
  useEffect(() => { if (gradeId) getSubjects(gradeId).then((s) => { setSubjects(s); if (s.length && !s.find(x => String(x.id) === subjectId)) setSubjectId(String(s[0].id)) }) }, [gradeId])
  useEffect(() => { if (subjectId) getLessons(subjectId, semester).then((l) => { setLessons(l); setLessonId(l.length ? String(l[0].id) : '') }) }, [subjectId, semester])

  const lesson = lessons.find((l) => String(l.id) === lessonId)
  const grade = grades.find((g) => String(g.id) === gradeId)
  const subject = subjects.find((s) => String(s.id) === subjectId)

  async function aiFill() {
    setBusy(true); setError(''); setMsg('')
    try {
      const { data, error } = await supabase.functions.invoke('generate-game', {
        body: { grade: grade?.name, semester, subject: subject?.name, lesson: lesson?.title, template },
      })
      if (error) throw error
      if (!data?.questions) throw new Error(data?.error || 'تعذر التوليد')
      setQuestions(data.questions)
      setMsg(`✨ عبّأ الذكاء الاصطناعي ${data.questions.length} سؤالًا — راجعها وعدّلها`)
    } catch (e) {
      setError('تعذر التوليد الآن (مفتاح الذكاء الاصطناعي قيد الضبط). يمكنك إضافة الأسئلة يدويًا.')
    } finally { setBusy(false) }
  }

  function addQuestion() { setQuestions([...questions, { q: '', options: ['', '', '', ''], correct: 0 }]) }
  function setQ(i, patch) { const qs = [...questions]; qs[i] = { ...qs[i], ...patch }; setQuestions(qs) }

  async function save(status) {
    if (!user) return
    const code = makeCode()
    const { data, error } = await supabase.from('games').insert({
      teacher_id: user.id, lesson_id: lessonId || null, template, questions, status, share_code: code,
    }).select().single()
    if (error) setError(error.message)
    else { setShareCode(code); setMsg(status === 'approved' ? `✅ حُفظت اللعبة — رابط اللعب: #/play/${code}` : '💾 حُفظت كمسودة') }
  }

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/teacher/dashboard" className="chip">← لوحة المعلم</Link>
        <span className="chip mr-auto">🕹️ استوديو الألعاب</span>
      </header>

      <div className="glass mt-5 p-4 flex items-center gap-3 flex-wrap text-sm font-bold">
        <select className="fdd" style={{ width: 'auto' }} value={gradeId} onChange={(e) => setGradeId(e.target.value)}>{grades.map((g) => <option key={g.id} value={g.id}>الصف {g.name}</option>)}</select>
        <select className="fdd" style={{ width: 'auto' }} value={semester} onChange={(e) => setSemester(Number(e.target.value))}><option value={1}>الفصل الأول</option><option value={2}>الفصل الثاني</option></select>
        <select className="fdd" style={{ width: 'auto' }} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <select className="fdd" style={{ width: 'auto' }} value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
          {lessons.length === 0 && <option value="">— لا دروس بعد —</option>}
          {lessons.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
        </select>
      </div>

      <h3 className="mt-6 text-xl font-black" style={{ color: '#fde68a' }}>1️⃣ اختر القالب</h3>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {TEMPLATES.map((t) => (
          <button key={t.key} className="glass p-4 text-center"
                  style={template === t.key ? { border: '3px solid #fbbf24', boxShadow: '0 0 24px rgba(251,191,36,.35)' } : {}}
                  onClick={() => setTemplate(t.key)}>
            <span className="text-3xl">{t.icon}</span>
            <b className="block mt-1 text-sm">{t.name}</b>
          </button>
        ))}
      </div>

      <h3 className="mt-6 text-xl font-black" style={{ color: '#fde68a' }}>2️⃣ المحتوى</h3>
      <button className="btn-gold mt-3 p-4 text-xl w-full" onClick={aiFill} disabled={busy || !lesson}>
        {busy ? '⏳ يعبّئ…' : '✨ عبّئ بالذكاء الاصطناعي من الدرس'}
      </button>
      {error && <p className="mt-3 text-center font-bold" style={{ color: '#fca5a5' }}>{error}</p>}
      {msg && <p className="mt-3 text-center font-black" style={{ color: '#86efac' }}>{msg}</p>}

      <div className="mt-4 flex flex-col gap-3">
        {questions.map((q, i) => (
          <div key={i} className="glass p-4">
            <input className="fdd" style={{ textAlign: 'right' }} placeholder={`السؤال ${i + 1}`} value={q.q}
                   onChange={(e) => setQ(i, { q: e.target.value })} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(q.options || []).map((o, j) => (
                <input key={j} className="fdd" style={{ textAlign: 'right', borderColor: q.correct === j ? '#22c55e' : undefined }}
                       placeholder={`الخيار ${j + 1}${q.correct === j ? ' ✅' : ''}`} value={o}
                       onChange={(e) => { const opts = [...q.options]; opts[j] = e.target.value; setQ(i, { options: opts }) }} />
              ))}
            </div>
            <div className="mt-2 flex gap-2 items-center text-sm font-bold" style={{ color: '#c4b5fd' }}>
              الصحيح:
              {(q.options || []).map((_, j) => (
                <button key={j} className="tab" style={{ flex: 'none', padding: '4px 12px', ...(q.correct === j ? { background: 'linear-gradient(135deg,#fbbf24,#f97316)', color: '#431407' } : {}) }}
                        onClick={() => setQ(i, { correct: j })}>{j + 1}</button>
              ))}
              <button className="mr-auto" style={{ color: '#fca5a5' }} onClick={() => setQuestions(questions.filter((_, k) => k !== i))}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
      <button className="tab mt-3" onClick={addQuestion}>➕ أضف سؤالًا يدويًا</button>

      <h3 className="mt-6 text-xl font-black" style={{ color: '#fde68a' }}>3️⃣ احفظ والعب</h3>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button className="tab" onClick={() => save('draft')} disabled={!questions.length}>💾 حفظ مسودة</button>
        <button className="tab active" onClick={() => save('approved')} disabled={!questions.length}>✅ اعتماد ونشر</button>
      </div>
      {shareCode && <Link className="btn-teal mt-4 p-4 text-xl text-center block" to={`/play/${shareCode}`}>🎮 جرّب اللعبة الآن (كود: {shareCode})</Link>}
    </div>
  )
}
