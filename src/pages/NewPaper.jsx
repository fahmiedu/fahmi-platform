import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { getGrades, getSubjects, getLessons } from '../lib/api'

export default function NewPaper() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [grades, setGrades] = useState([]); const [subjects, setSubjects] = useState([]); const [lessons, setLessons] = useState([])
  const [gradeId, setGradeId] = useState(params.get('grade') || '')
  const [semester, setSemester] = useState(Number(params.get('semester') || 1))
  const [subjectId, setSubjectId] = useState(params.get('subject') || '')
  const [lessonId, setLessonId] = useState('')
  const [school, setSchool] = useState('')
  const [file, setFile] = useState(null)
  const [questions, setQuestions] = useState([])
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [doneMsg, setDoneMsg] = useState('')

  useEffect(() => { getGrades().then((g) => { setGrades(g); if (!gradeId && g.length) setGradeId(String(g[8]?.id || g[0].id)) }) }, [])
  useEffect(() => { if (gradeId) getSubjects(gradeId).then((s) => { setSubjects(s); if (s.length && !s.find(x => String(x.id) === subjectId)) setSubjectId(String(s[0].id)) }) }, [gradeId])
  useEffect(() => { if (subjectId) getLessons(subjectId, semester).then((l) => { setLessons(l); setLessonId(l.length ? String(l[0].id) : '') }) }, [subjectId, semester])

  const grade = grades.find((g) => String(g.id) === gradeId)
  const subject = subjects.find((s) => String(s.id) === subjectId)

  async function convert() {
    if (!file) return
    setBusy('يقرأ الورقة…'); setError('')
    try {
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
      const buf = await file.arrayBuffer()
      const pdf = await pdfjs.getDocument({ data: buf }).promise
      let text = ''
      for (let p = 1; p <= Math.min(pdf.numPages, 10); p++) {
        const page = await pdf.getPage(p)
        const content = await page.getTextContent()
        text += content.items.map((i) => i.str).join(' ') + '\n'
      }
      if (text.trim().length < 30) throw new Error('تعذر استخراج نص كافٍ من الورقة (قد تكون صورًا ممسوحة)')
      setBusy('يحوّلها لتدريب تفاعلي…')
      const { data, error } = await supabase.functions.invoke('convert-paper', {
        body: { text, grade: grade?.name, subject: subject?.name },
      })
      if (error) throw error
      if (!data?.questions?.length) throw new Error(data?.error || 'لم تُستخرج أسئلة')
      setQuestions(data.questions)
      setBusy('')
    } catch (e) { setError(String(e.message || e)); setBusy('') }
  }

  async function publish() {
    if (!user || !questions.length) return
    setBusy('ينشر…')
    let fileUrl = null
    if (file) {
      const path = `${user.id}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, '_')}`
      const { data } = await supabase.storage.from('papers').upload(path, file)
      if (data) {
        const { data: pub } = supabase.storage.from('papers').getPublicUrl(path)
        fileUrl = pub?.publicUrl
      }
    }
    const { error } = await supabase.from('revision_papers').insert({
      teacher_id: user.id, school_name: school || null, lesson_id: lessonId || null,
      file_url: fileUrl, interactive_questions: questions, status: 'approved',
    })
    setBusy('')
    if (error) setError(error.message)
    else setDoneMsg('✅ نُشرت الورقة في «مراجعات المدارس» وتفتح للطلاب كتدريب تفاعلي')
  }

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/teacher/dashboard" className="chip">← لوحة المعلم</Link>
        <span className="chip mr-auto">🏫 رفع ورقة مراجعة</span>
      </header>

      <h2 className="mt-8 text-3xl font-black">حوّل ورقة المدرسة <span className="grad-text">لتدريب تفاعلي</span></h2>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div><div className="fdd-label">الصف</div>
          <select className="fdd" value={gradeId} onChange={(e) => setGradeId(e.target.value)}>{grades.map((g) => <option key={g.id} value={g.id}>الصف {g.name}</option>)}</select></div>
        <div><div className="fdd-label">الفصل الدراسي</div>
          <select className="fdd" value={semester} onChange={(e) => setSemester(Number(e.target.value))}><option value={1}>الأول</option><option value={2}>الثاني</option></select></div>
        <div><div className="fdd-label">المادة</div>
          <select className="fdd" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div><div className="fdd-label">الدرس (اختياري)</div>
          <select className="fdd" value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
            <option value="">عام</option>
            {lessons.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
          </select></div>
      </div>
      <input className="fdd mt-4" style={{ textAlign: 'right' }} placeholder="اسم المدرسة (اختياري — يُنسب للورقة)"
             value={school} onChange={(e) => setSchool(e.target.value)} />

      <label className="glass-strong mt-4 p-8 text-center block cursor-pointer">
        <span className="text-5xl">📄</span>
        <p className="mt-2 text-xl font-black">{file ? file.name : 'اختر ملف PDF للورقة'}</p>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
      </label>

      <button className="btn-gold mt-5 p-5 text-2xl w-full" onClick={convert} disabled={!file || !!busy}>
        {busy ? `⏳ ${busy}` : '✨ حوّلها لتدريب تفاعلي'}
      </button>
      {error && <p className="mt-4 text-center font-bold" style={{ color: '#fca5a5' }}>{error}</p>}

      {questions.length > 0 && (
        <>
          <h3 className="mt-6 text-xl font-black" style={{ color: '#fde68a' }}>استُخرج {questions.length} سؤالًا — راجعها ثم انشر</h3>
          <div className="mt-3 flex flex-col gap-3">
            {questions.map((q, i) => (
              <div key={i} className="glass p-4">
                <b>{i + 1}. {q.q}</b>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm font-bold">
                  {(q.options || []).map((o, j) => (
                    <span key={j} className="p-2 rounded-xl" style={j === q.correct ? { background: 'rgba(34,197,94,.22)', color: '#86efac' } : { color: '#c4b5fd' }}>{o}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button className="btn-gold mt-5 p-5 text-2xl w-full" onClick={publish} disabled={!!busy}>{busy || '✅ اعتماد ونشر في مراجعات المدارس'}</button>
          {doneMsg && <p className="mt-4 text-center font-black text-xl" style={{ color: '#86efac' }}>{doneMsg}</p>}
        </>
      )}
    </div>
  )
}
