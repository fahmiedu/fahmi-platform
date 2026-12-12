import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Home from './pages/Home.jsx'
import Student from './pages/Student.jsx'
import Teacher from './pages/Teacher.jsx'
import TeacherLogin from './pages/TeacherLogin.jsx'
import NewWorksheet from './pages/NewWorksheet.jsx'
import GameStudio from './pages/GameStudio.jsx'
import Play from './pages/Play.jsx'
import NewSession from './pages/NewSession.jsx'
import Session from './pages/Session.jsx'
import GroupPlay from './pages/GroupPlay.jsx'
import { AuthProvider } from './lib/auth.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route element={<App />}>
            <Route path="/" element={<Home />} />
            <Route path="/student" element={<Student />} />
            <Route path="/teacher" element={<TeacherLogin />} />
            <Route path="/teacher/dashboard" element={<Teacher />} />
            <Route path="/teacher/worksheet/new" element={<NewWorksheet />} />
            <Route path="/teacher/games/new" element={<GameStudio />} />
            <Route path="/play/:code" element={<Play />} />
            <Route path="/teacher/session/new" element={<NewSession />} />
            <Route path="/session/:id" element={<Session />} />
            <Route path="/group/:code" element={<GroupPlay />} />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  </React.StrictMode>
)
