import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function GroupPlay() {
  const { code } = useParams()
  const [session, setSession] = useState(null)
  const [game, setGame] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [name, setName] = useState('')
  const [player, setPlayer] = useState(null)
  const [picked, setPicked] = useState(null)
  const [answeredQ, setAnsweredQ] = useState(-1)

  useEffect(() => {
    supabase.from('sessions').select('*, games(*, lessons(title))').eq('join_code', code.toUpperCase()).order('id', { ascending: false }).limit(1).single()
      .then(({ data }) => { if (data) { setSession(data); setGame(data.games) } else setNotFound(true) })
  }, [code])

  useEffect(() => {
    if (!session) return
    const ch = supabase.channel(`gsess-${session.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'sessions', filter: `id=eq.${session.id}` },
        (p) => { setSession((s) => ({ ...s, ...p.new })); setPicked(null) })
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [session?.id])

  async function join() {
    const { data } = await supabase.from('session_players').insert({ session_id: session.id, name: name.trim(), score: 0 }).select().single()
    if (data) setPlayer(data)
  }

  async function pick(j) {
    if (picked !== null || !player) return
    setPicked(j)
    setAnsweredQ(session.current_question)
    if (j === q.correct) {
      const newScore = (player.score || 0) + 100
      setPlayer({ ...player, score: newScore })
      await supabase.from('session_players').update({ score: newScore }).eq('id', player.id)
    }
  }

  if (notFound) return <div className="page"><div className="glass-strong mt-20 p-10 text-center"><h2 className="text-2xl font-black">الكود غير صحيح أو الجلسة انتهت</h2><Link to="/student" className="btn-gold inline-block mt-6 px-8 py-4 text-xl">العودة</Link></div></div>
  if (!session || !game) return <div className="page"><p className="text-center mt-20 text-xl font-bold">⏳ يتصل بالجلسة…</p></div>

  if (!player) return (
    <div className="page">
      <div className="glass-strong mt-16 p-10 text-center flex flex-col gap-5">
        <span className="text-6xl">🎮</span>
        <h2 className="text-3xl font-black">{game.lessons?.title || 'منافسة مباشرة'}</h2>
        <input className="fdd" style={{ textAlign: 'center' }} placeholder="اكتب اسمك يا بطل" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-gold p-4 text-2xl" disabled={!name.trim()} onClick={join}>انضم للمنافسة</button>
      </div>
    </div>
  )

  if (session.state === 'lobby') return (
    <div className="page"><div className="glass-strong mt-20 p-10 text-center">
      <span className="text-6xl">⏳</span>
      <h2 className="mt-4 text-2xl font-black">انضممت يا {name}! بانتظار بدء المعلم…</h2>
      <p className="mt-2 font-bold" style={{ color: '#fbbf24' }}>⭐ نقاطك: {player.score}</p>
    </div></div>
  )

  if (session.state === 'done') return (
    <div className="page"><div className="text-center mt-16">
      <span className="text-8xl">🏆</span>
      <h2 className="mt-3 text-4xl font-black">أحسنت يا <span className="grad-text">{name}</span>!</h2>
      <div className="glass mt-8 p-6 text-center"><b className="block text-5xl" style={{ color: '#fbbf24' }}>{player.score}</b><span className="font-bold" style={{ color: '#ddd6fe' }}>نقطة</span></div>
      <Link to="/student" className="btn-teal mt-6 p-4 text-xl block text-center">📚 افتح المراجعة</Link>
    </div></div>
  )

  const q = game.questions?.[session.current_question]
  if (!q) return null
  const already = answeredQ === session.current_question

  return (
    <div className="page">
      <div className="glass mt-4 p-3 flex items-center gap-3 font-bold">
        <span>⚡ السؤال {session.current_question + 1}</span>
        <span className="mr-auto" style={{ color: '#fbbf24' }}>⭐ {player.score}</span>
      </div>
      <div className="glass-strong mt-6 p-7"><h2 className="text-2xl font-black leading-relaxed">{q.q}</h2></div>
      <div className="mt-5 flex flex-col gap-3">
        {(q.options || []).map((o, j) => {
          let style = {}
          if (picked !== null) {
            if (j === q.correct) style = { background: 'rgba(34,197,94,.25)', borderColor: 'rgba(34,197,94,.6)' }
            else if (j === picked) style = { background: 'rgba(239,68,68,.2)', borderColor: 'rgba(239,68,68,.55)' }
          }
          return <button key={j} className="glass p-5 text-xl font-extrabold text-right" style={style} disabled={already} onClick={() => pick(j)}>{o}</button>
        })}
      </div>
      {already && <p className="mt-5 text-center font-bold" style={{ color: '#c4b5fd' }}>⏳ بانتظار سؤال المعلم التالي…</p>}
    </div>
  )
}
