import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function SchoolPapers() {
  const [papers, setPapers] = useState([])
  useEffect(() => {
    supabase.from('revision_papers').select('*, lessons(title)').eq('status', 'approved').order('created_at', { ascending: false })
      .then(({ data }) => setPapers(data || []))
  }, [])
  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/student" className="chip">← صفحة الطالب</Link>
        <span className="chip mr-auto">🏫 مراجعات المدارس</span>
      </header>
      <h2 className="mt-8 text-3xl font-black">أوراق مراجعة من <span className="grad-text">مدارس قطرية</span></h2>
      <p className="mt-2 font-semibold" style={{ color: '#c4b5fd' }}>كل ورقة تنفتح كتدريب تفاعلي بتصحيح آلي فوري</p>
      <div className="mt-6 flex flex-col gap-3">
        {papers.length === 0 && <div className="glass p-8 text-center"><span className="text-4xl">📭</span><p className="mt-2 font-bold" style={{ color: '#c4b5fd' }}>لا أوراق منشورة بعد — أول ورقة يرفعها معلمك ستظهر هنا</p></div>}
        {papers.map((p) => (
          <Link key={p.id} to={`/paper/${p.id}`} className="glass p-5 flex items-center gap-4">
            <span className="text-3xl">🧾</span>
            <div className="flex-1">
              <b className="text-lg">{p.school_name || 'مدرسة'}</b>
              <p className="text-sm font-semibold" style={{ color: '#c4b5fd' }}>{p.lessons?.title || 'مراجعة عامة'} • {(p.interactive_questions || []).length} سؤالًا</p>
            </div>
            <span className="chip" style={{ color: '#5eead4' }}>ابدأ ⚡</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
