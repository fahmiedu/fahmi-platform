import { supabase } from './supabase'

export async function getGrades() {
  const { data } = await supabase.from('grades').select('*').order('sort')
  return data || []
}
export async function getSubjects(gradeId) {
  const q = supabase.from('subjects').select('*')
  if (gradeId) q.eq('grade_id', gradeId)
  const { data } = await q
  return data || []
}
export async function getLessons(subjectId, semester) {
  const q = supabase.from('lessons').select('*')
  if (subjectId) q.eq('subject_id', subjectId)
  if (semester) q.eq('semester', semester)
  const { data } = await q.order('id')
  return data || []
}
// دروس اللغة العربية لصف معين (المنصة متخصصة بالعربية)
export async function getArabicLessons(gradeId, semester) {
  const { data } = await supabase
    .from('lessons')
    .select('id, title, unit, semester, subjects!inner(name, grade_id)')
    .eq('subjects.grade_id', gradeId)
    .eq('subjects.name', 'اللغة العربية')
    .eq('semester', semester)
    .order('id')
  return data || []
}
export async function myWorksheets(teacherId) {
  const { data } = await supabase.from('worksheets').select('*, lessons(title)').eq('teacher_id', teacherId).order('created_at', { ascending: false }).limit(20)
  return data || []
}
export async function myGames(teacherId) {
  const { data } = await supabase.from('games').select('*').eq('teacher_id', teacherId).order('created_at', { ascending: false }).limit(20)
  return data || []
}
export function makeCode(len = 5) {
  const chars = 'ABDEFGHJKMNPQRSTUWXYZ23456789'
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}
