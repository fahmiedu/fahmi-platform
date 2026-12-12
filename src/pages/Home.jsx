import { Link } from 'react-router-dom'

const FEATURES = [
  { icon: '📚', title: 'مولّد الملازم المتمايزة', desc: 'ثلاثة مستويات لكل درس تناسب كل فئات طلابك، بضغطة واحدة' },
  { icon: '🕹️', title: 'استوديو الألعاب', desc: 'قوالب جاهزة يعبّيها الذكاء الاصطناعي من درسك، وعدّلها كما تشاء' },
  { icon: '⚡', title: 'لعب جماعي مباشر', desc: 'منافسة حية داخل الفصل بكود دخول، ونتائج تُرصد لحظيًا' },
  { icon: '✅', title: 'تدريبات وشروحات', desc: 'تصحيح آلي فوري يُظهر لكل طالب نقاط قوته وما يحتاجه' },
]

export default function Home() {
  return (
    <div className="page">
      <header className="flex items-center gap-4">
        <div className="w-[72px] h-[72px] rounded-[20px] flex items-center justify-center text-4xl"
             style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 10px 26px rgba(245,158,11,.4)' }}>
          🎓
        </div>
        <div>
          <h1 className="text-2xl font-black">منصة فهمي التعليمية</h1>
          <p className="text-sm font-semibold" style={{ color: '#c4b5fd' }}>للغة العربية على منهج قطر</p>
        </div>
        <span className="chip mr-auto">مجاني 100%</span>
      </header>

      <section className="mt-12">
        <h2 className="text-4xl font-black leading-relaxed">
          فصلك… <span className="grad-text">أذكى</span>، أمتع، وأقرب <span className="grad-text">لطلابك</span>
        </h2>
        <p className="mt-4 text-lg font-semibold leading-loose" style={{ color: '#ddd6fe' }}>
          ملازم ومراجعات لغتنا الجميلة بثلاثة مستويات، ألعاب تفاعلية تصنعها بدقيقة، ولعب جماعي مباشر داخل الفصل. كل هذا في مكان واحد.
        </p>
      </section>

      <h3 className="mt-10 text-2xl font-black" style={{ color: '#fde68a' }}>من أنت؟</h3>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <Link to="/teacher" className="btn-gold p-6 text-center block">
          <span className="text-5xl block">🧑‍🏫</span>
          <span className="block mt-2 text-2xl">أنا معلم</span>
          <span className="block mt-1 text-sm font-bold" style={{ color: '#7c2d12' }}>أنشئ الملازم والألعاب وأدر جلساتك</span>
        </Link>
        <Link to="/student" className="btn-teal p-6 text-center block">
          <span className="text-5xl block">🎓</span>
          <span className="block mt-2 text-2xl">أنا طالب</span>
          <span className="block mt-1 text-sm font-bold" style={{ color: '#99f6e4' }}>العب وتدرّب وراجع ما يناسب مستواك</span>
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="glass p-5">
            <span className="text-3xl">{f.icon}</span>
            <h4 className="mt-2 text-lg font-extrabold">{f.title}</h4>
            <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: '#d8ccff' }}>{f.desc}</p>
          </div>
        ))}
      </div>

      <footer className="mt-auto pt-8">
        <div className="glass-strong p-4 flex justify-around text-center text-sm font-bold" style={{ color: '#e9d5ff' }}>
          <div><b className="block text-xl" style={{ color: '#fbbf24' }}>0 ر.ق</b>تكلفة التشغيل</div>
          <div><b className="block text-xl">📱💻</b>جوال وكمبيوتر</div>
          <div><b className="block text-xl">🇶🇦</b>متخصصة باللغة العربية</div>
        </div>
      </footer>
    </div>
  )
}
