import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { myGames, makeCode } from '../lib/api'

export default function NewSession() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [games, setGames] = useState([])
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (user) myGames(user.id).then((g) => setGames(g.filter((x) => x.status === 'approved'))) }, [user])

  async function start(gameId) {
    setBusy(true)
    const { data, error } = await supabase.from('sessions').insert({ game_id: gameId, join_code: makeCode(), state: 'lobby', current_question: 0 }).select().single()
    setBusy(false)
    if (data) navigate(`/session/${data.id}`)
    else if (error) alert(error.message)
  }

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/teacher/dashboard" className="chip">← لوحة المعلم</Link>
        <span className="chip mr-auto">⚡ جلسة جماعية</span>
      </header>
      <h2 className="mt-8 text-3xl font-black">اختر لعبة <span className="grad-text">لبدء الجلسة</span></h2>
      <div className="mt-6 flex flex-col gap-3">
        {games.length === 0 && <p className="font-semibold" style={{ color: '#c4b5fd' }}>لا ألعاب معتمدة بعد — أنشئ لعبة من استوديو الألعاب أولًا.</p>}
        {games.map((g) => (
          <div key={g.id} className="glass p-4 flex items-center gap-3">
            <div className="flex-1"><b className="text-lg">{(g.questions?.length || 0)} سؤالًا</b><p className="text-sm font-semibold" style={{ color: '#c4b5fd' }}>كود اللعبة: {g.share_code}</p></div>
            <button className="btn-gold px-6 py-3 text-lg" disabled={busy} onClick={() => start(g.id)}>⚡ ابدأ</button>
          </div>
        ))}
      </div>
    </div>
  )
}
