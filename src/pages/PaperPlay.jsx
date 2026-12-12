import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function PaperPlay() {
  const { id } = useParams()
  const [paper, setPaper] = useState(null)
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    supabase.from('revision_papers').select('*').eq('id', id).eq('status', 'approved').single()
      .then(({ data }) => setPaper(data))
  }, [id])

  if (!paper) return <div className="page"><p className="text-center mt-20 text-xl font-bold">⏳ يحمّل…</p></div>
  const qs = paper.interactive_questions || []
  const q = qs[idx]

  function pick(j) {
    if (picked !== null) return
    setPicked(j)
    if (j === q.correct) setScore((s) => s + 100)
    setTimeout(() => {
      setPicked(null)
      if (idx + 1 < qs.length) setIdx(idx + 1); else setDone(true)
    }, 1200)
  }

  if (done) return (
    <div className="page"><div className="text-center mt-16">
      <span className="text-8xl">🏆</span>
      <h2 className="mt-3 text-4xl font-black">أنهيت <span className="grad-text">المراجعة</span>!</h2>
      <div className="glass mt-8 p-6 text-center"><b className="block text-5xl" style={{ color: '#fbbf24' }}>{score}</b><span className="font-bold" style={{ color: '#ddd6fe' }}>نقطة من {qs.length * 100}</span></div>
      <Link to="/student" className="btn-teal mt-6 p-4 text-xl block text-center">العودة للمراجعات</Link>
    </div></div>
  )

  return (
    <div className="page">
      <div className="glass mt-4 p-3 flex items-center gap-3 font-bold">
        <span>🏫 {paper.school_name || 'ورقة مراجعة'}</span>
        <span className="mr-auto" style={{ color: '#fbbf24' }}>{idx + 1}/{qs.length} • ⭐ {score}</span>
      </div>
      <div className="glass-strong mt-6 p-7"><h2 className="text-2xl font-black leading-relaxed">{q.q}</h2></div>
      <div className="mt-5 flex flex-col gap-3">
        {(q.options || []).map((o, j) => {
          let style = {}
          if (picked !== null) {
            if (j === q.correct) style = { background: 'rgba(34,197,94,.25)', borderColor: 'rgba(34,197,94,.6)' }
            else if (j === picked) style = { background: 'rgba(239,68,68,.2)', borderColor: 'rgba(239,68,68,.55)' }
          }
          return <button key={j} className="glass p-5 text-xl font-extrabold text-right" style={style} onClick={() => pick(j)}>{o}</button>
        })}
      </div>
    </div>
  )
}
