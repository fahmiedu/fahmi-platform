import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Session() {
  const { id } = useParams()
  const [session, setSession] = useState(null)
  const [game, setGame] = useState(null)
  const [players, setPlayers] = useState([])

  useEffect(() => {
    supabase.from('sessions').select('*, games(*, lessons(title))').eq('id', id).single()
      .then(({ data }) => { if (data) { setSession(data); setGame(data.games) } })
    const ch = supabase.channel(`sess-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'session_players', filter: `session_id=eq.${id}` },
        () => supabase.from('session_players').select('*').eq('session_id', id).order('score', { ascending: false }).then(({ data }) => setPlayers(data || [])))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'sessions', filter: `id=eq.${id}` },
        (p) => setSession((s) => ({ ...s, ...p.new })))
      .subscribe()
    supabase.from('session_players').select('*').eq('session_id', id).order('score', { ascending: false }).then(({ data }) => setPlayers(data || []))
    return () => { supabase.removeChannel(ch) }
  }, [id])

  if (!session || !game) return <div className="page"><p className="text-center mt-20 text-xl font-bold">⏳ يجهّز الجلسة…</p></div>

  const totalQ = game.questions?.length || 0
  const q = game.questions?.[session.current_question]

  async function next() {
    const nextIdx = session.current_question + 1
    await supabase.from('sessions').update(nextIdx >= totalQ ? { state: 'done' } : { state: 'question', current_question: nextIdx }).eq('id', id)
    if (session.state === 'lobby') await supabase.from('sessions').update({ state: 'question', current_question: 0 }).eq('id', id)
  }
  async function begin() { await supabase.from('sessions').update({ state: 'question', current_question: 0 }).eq('id', id) }

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/teacher/dashboard" className="chip">← لوحة المعلم</Link>
        <span className="chip mr-auto">{game.lessons?.title || 'جلسة مباشرة'}</span>
      </header>

      <div className="glass-strong mt-6 p-8 text-center">
        <p className="text-lg font-bold" style={{ color: '#ddd6fe' }}>ادخل على منصة فهمي واكتب الكود:</p>
        <div className="grad-text mt-2" style={{ fontSize: 84, fontWeight: 900, letterSpacing: 16 }}>{session.join_code}</div>
        <p className="mt-2 font-bold" style={{ color: '#5eead4' }}>بدون حساب • الكود + الاسم فقط</p>
      </div>

      <div className="glass mt-5 p-4 flex items-center gap-3 font-bold">
        <span>👥 المنضمون: {players.length}</span>
        <span className="mr-auto chip">{session.state === 'lobby' ? 'بانتظار البدء' : session.state === 'done' ? 'انتهت الجلسة' : `السؤال ${session.current_question + 1} من ${totalQ}`}</span>
      </div>

      {session.state === 'question' && q && (
        <div className="glass-strong mt-4 p-5">
          <b className="text-xl">{q.q}</b>
        </div>
      )}

      <h3 className="mt-6 text-xl font-black" style={{ color: '#fde68a' }}>🏆 لوحة النتائج الحية</h3>
      <div className="mt-3 flex flex-col gap-2">
        {players.map((p, i) => (
          <div key={p.id} className="glass p-3 flex items-center gap-3">
            <b className="text-lg">{medals[i] || `${i + 1}.`} {p.name}</b>
            <span className="chip mr-auto" style={{ color: '#86efac' }}>{p.score} نقطة</span>
          </div>
        ))}
        {players.length === 0 && <p className="font-semibold" style={{ color: '#c4b5fd' }}>بانتظار انضمام الطلاب…</p>}
      </div>

      <div className="mt-auto pt-6">
        {session.state === 'lobby' && <button className="btn-gold w-full p-5 text-2xl" onClick={begin}>▶️ ابدأ المنافسة</button>}
        {session.state === 'question' && <button className="btn-gold w-full p-5 text-2xl" onClick={next}>⏭️ {session.current_question + 1 >= totalQ ? 'إنهاء الجلسة' : 'السؤال التالي'}</button>}
        {session.state === 'done' && <p className="text-center text-2xl font-black" style={{ color: '#86efac' }}>انتهت الجلسة — النتائج محفوظة ✅</p>}
      </div>
    </div>
  )
}
