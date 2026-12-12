import { Outlet } from 'react-router-dom'

export default function App() {
  return (
    <>
      <div className="blobs">
        <div className="blob blob-gold" />
        <div className="blob blob-teal" />
        <div className="blob blob-pink" />
      </div>
      <Outlet />
    </>
  )
}
