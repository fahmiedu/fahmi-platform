import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GRADES, SEMESTERS, TABS, DEMO_REVISIONS } from '../lib/data'

export default function Student() {
  const [grade, setGrade] = useState('التاسع')
  const [semester, setSemester] = useState('الأول')
  const [tab, setTab] = useState('مراجعات')

  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/" className="w-[60px] h-[60px] rounded-[18px] flex items-center justify-center text-3xl"
              style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)' }}>🎓</Link>
        <div>
          <h1 className="text-xl font-black">منصة فهمي التعليمية</h1>
          <p className="text-xs font-semibold" style={{ color: '#c4b5fd' }}>للغة العربية على منهج قطر</p>
        </div>
        <span className="chip mr-auto">🎓 طالب • لغة عربية</span>
      </header>

      <h2 className="mt-8 text-3xl font-black">أهلاً يا <span className="grad-text">بطل</span> 👋</h2>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <div className="fdd-label">الصف</div>
          <select className="fdd" value={grade} onChange={(e) => setGrade(e.target.value)}>
            {GRADES.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <div className="fdd-label">الفصل الدراسي</div>
          <select className="fdd" value={semester} onChange={(e) => setSemester(e.target.value)}>
            {SEMESTERS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        {TABS.map((t) => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'مراجعات' && (
        <div className="mt-5 grid grid-cols-2 gap-4">
          {DEMO_REVISIONS.map((r) => (
            r.title === 'مراجعات المدارس' ? (
              <Link key={r.title} to="/papers" className="glass p-5 block">
                <span className="text-3xl">{r.icon}</span>
                <h4 className="mt-2 text-lg font-extrabold">{r.title}</h4>
                <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: '#d8ccff' }}>{r.desc} — تنفتح كتدريب تفاعلي ⚡</p>
              </Link>
            ) : (
              <div key={r.title} className="glass p-5">
                <span className="text-3xl">{r.icon}</span>
                <h4 className="mt-2 text-lg font-extrabold">{r.title}</h4>
                <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: '#d8ccff' }}>{r.desc}</p>
              </div>
            )
          ))}
        </div>
      )}
      {tab !== 'مراجعات' && (
        <div className="glass-strong mt-5 p-8 text-center">
          <p className="text-xl font-extrabold">تبويب «{tab}»</p>
          <p className="mt-2 font-semibold" style={{ color: '#c4b5fd' }}>
            محتوى {tab} في اللغة العربية — الصف {grade} — الفصل {semester} يُبنى في المرحلة التالية 🚧
          </p>
        </div>
      )}

      <footer className="mt-auto pt-8">
        <button className="btn-teal w-full p-5 flex items-center justify-center gap-3 text-xl" disabled>
          🎮 انضم للعب الجماعي
          <span className="text-sm font-bold" style={{ color: '#99f6e4' }}>متوقف مؤقتًا</span>
        </button>
      </footer>
    </div>
  )
}
