import { callGemini, corsHeaders } from '../_shared/gemini.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const { grade, semester, subject, lesson, unit } = await req.json()
    const prompt = `أنت معلم خبير في منهج دولة قطر. أنشئ ملزمة تعليمية لدرس «${lesson}» (${unit || ''}) في مادة ${subject} للصف ${grade}، الفصل الدراسي ${semester}.

أنشئ ثلاث نسخ متمايزة من الملزمة:
1. basic (أساسي): تأسيس المفاهيم بلغة بسيطة وأمثلة من حياة الطالب، مع 5 تدريبات سهلة وإجاباتها.
2. mid (متوسط): تعميق الفهم بشرح أوفى، مع 5 تدريبات متوسطة وإجاباتها.
3. advanced (متقدم): أسئلة تحدٍّ ومهارات تفكير عليا، مع 5 تدريبات متقدمة وإجاباتها.

اكتب بالعربية الفصحى السليمة. أخرج JSON فقط بهذه البنية:
{"basic": {"text": "..."}, "mid": {"text": "..."}, "advanced": {"text": "..."}}
حيث text هو نص الملزمة الكامل منسقًا بعناوين وفقرات وأسئلة مرقمة وإجابات في النهاية.`
    const raw = await callGemini(prompt)
    const worksheets = JSON.parse(raw.replace(/```json|```/g, ''))
    return new Response(JSON.stringify({ worksheets }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
