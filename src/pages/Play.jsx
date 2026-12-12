import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Play() {
  const { code } = useParams()
  const [game, setGame] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [name, setName] = useState('')
  const [started, setStarted] = useState(false)
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState(null)
  const [wrong, setWrong] = useState([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    supabase.from('games').select('*, lessons(title)').eq('share_code', code).eq('status', 'approved').single()
      .then(({ data }) => { if (data) setGame(data); else setNotFound(true) })
  }, [code])

  const qs = useMemo(() => game?.questions || [], [game])
  const q = qs[idx]

  function pick(j) {
    if (picked !== null) return
    setPicked(j)
    if (j === q.correct) setScore((s) => s + 100)
    else setWrong((w) => [...w, q.q])
    setTimeout(() => {
      setPicked(null)
      if (idx + 1 < qs.length) setIdx(idx + 1)
      else {
        setDone(true)
        supabase.from('solo_results').insert({ game_id: game.id, player_name: name, score: score + (j === q.correct ? 100 : 0), wrong_lessons: wrong })
      }
    }, 1200)
  }

  if (notFound) return <div className="page"><div className="glass-strong mt-20 p-10 text-center"><h2 className="text-2xl font-black">الكود غير صحيح أو اللعبة غير منشورة</h2><Link to="/" className="btn-gold inline-block mt-6 px-8 py-4 text-xl">الرئيسية</Link></div></div>
  if (!game) return <div className="page"><p className="text-center mt-20 text-xl font-bold">⏳ يحمّل اللعبة…</p></div>

  if (!started) return (
    <div className="page">
      <div className="glass-strong mt-16 p-10 text-center flex flex-col gap-5">
        <span className="text-6xl">🏁</span>
        <h2 className="text-3xl font-black">{game.lessons?.title || 'لعبة تعليمية'}</h2>
        <p className="font-semibold" style={{ color: '#c4b5fd' }}>{qs.length} سؤالًا • كل إجابة صحيحة = 100 نقطة</p>
        <input className="fdd" style={{ textAlign: 'center' }} placeholder="اكتب اسمك يا بطل" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-gold p-4 text-2xl" disabled={!name.trim()} onClick={() => setStarted(true)}>▶️ ابدأ اللعب</button>
      </div>
    </div>
  )

  if (done) return (
    <div className="page">
      <div className="text-center mt-14">
        <span className="text-8xl">🏆</span>
        <h2 className="mt-3 text-4xl font-black">مبروك يا <span className="grad-text">{name}</span>!</h2>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 text-center">
        <div className="glass p-5"><b className="block text-4xl" style={{ color: '#fbbf24' }}>{score}</b><span className="font-bold" style={{ color: '#ddd6fe' }}>نقطة</span></div>
        <div className="glass p-5"><b className="block text-4xl" style={{ color: '#fbbf24' }}>{qs.length - wrong.length}/{qs.length}</b><span className="font-bold" style={{ color: '#ddd6fe' }}>إجابات صحيحة</span></div>
      </div>
      {wrong.length > 0 && (
        <>
          <h3 className="mt-8 text-xl font-black" style={{ color: '#fde68a' }}>📌 راجعها قبل الاختبار</h3>
          <div className="mt-3 flex flex-col gap-2">
            {wrong.map((w, i) => <div key={i} className="glass p-4 font-bold" style={{ color: '#e9d5ff' }}>❌ {w}</div>)}
          </div>
        </>
      )}
      <div className="mt-auto pt-8 grid grid-cols-2 gap-3">
        <button className="tab active" onClick={() => { setIdx(0); setScore(0); setWrong([]); setDone(false); setStarted(false) }}>🔁 العب مرة أخرى</button>
        <Link to="/student" className="tab text-center leading-[3]">📚 افتح المراجعة</Link>
      </div>
    </div>
  )

  return (
    <div className="page">
      <div className="glass mt-4 p-3 flex items-center gap-3 font-bold">
        <span>🏁 السؤال {idx + 1} من {qs.length}</span>
        <span className="mr-auto" style={{ color: '#fbbf24' }}>⭐ {score}</span>
      </div>
      <div className="glass-strong mt-6 p-7">
        <h2 className="text-2xl font-black leading-relaxed">{q.q}</h2>
      </div>
      <div className="mt-5 flex flex-col gap-3">
        {(q.options || []).map((o, j) => {
          let style = {}
          if (picked !== null) {
            if (j === q.correct) style = { background: 'rgba(34,197,94,.25)', borderColor: 'rgba(34,197,94,.6)' }
            else if (j === picked) style = { background: 'rgba(239,68,68,.2)', borderColor: 'rgba(239,68,68,.55)' }
          }
          return (
            <button key={j} className="glass p-5 text-xl font-extrabold text-right" style={style} onClick={() => pick(j)}>
              {picked !== null && j === q.correct ? '✅ ' : picked === j && j !== q.correct ? '❌ ' : ''}{o}
            </button>
          )
        })}
      </div>
    </div>
  )
}
