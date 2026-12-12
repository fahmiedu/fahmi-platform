import { Link } from 'react-router-dom'

export default function Teacher() {
  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <Link to="/" className="w-[60px] h-[60px] rounded-[18px] flex items-center justify-center text-3xl"
              style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)' }}>🎓</Link>
        <div>
          <h1 className="text-xl font-black">منصة فهمي التعليمية</h1>
          <p className="text-xs font-semibold" style={{ color: '#c4b5fd' }}>للمعلم والطالب على منهج قطر</p>
        </div>
        <span className="chip mr-auto">🧑‍🏫 معلم</span>
      </header>

      <div className="glass-strong mt-16 p-10 text-center">
        <span className="text-6xl">🚧</span>
        <h2 className="mt-4 text-3xl font-black">لوحة المعلم</h2>
        <p className="mt-3 text-lg font-semibold leading-loose" style={{ color: '#ddd6fe' }}>
          تسجيل الدخول ومولّد الملازم واستوديو الألعاب والجلسات الجماعية تُبنى في المرحلة الثانية، بعد ربط قاعدة البيانات.
        </p>
        <Link to="/" className="btn-gold inline-block mt-6 px-8 py-4 text-xl">← العودة للرئيسية</Link>
      </div>
    </div>
  )
}
