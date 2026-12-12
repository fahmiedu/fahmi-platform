import { Outlet } from 'react-router-dom'

export default function App() {
  return (
    <>
      <div className="blobs">
        <div className="blob blob-gold" />
        <div className="blob blob-teal" />
        <div className="blob blob-pink" />
      </div>
      <div className="relative z-10 mx-auto max-w-[720px] px-5 pt-4 text-center text-sm text-amber-100" role="status">نسخة تجريبية للغة العربية. لا تدخل بيانات طلاب حقيقية. التوليد واللعب الجماعي متوقفان مؤقتًا.</div>
      <Outlet />
    </>
  )
}
