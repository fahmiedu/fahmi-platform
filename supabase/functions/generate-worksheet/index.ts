const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

async function callGemini(prompt: string): Promise<string> {
  const key = Deno.env.get('GEMINI_API_KEY')
  if (!key) throw new Error('GEMINI_API_KEY not set')
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, responseMimeType: 'application/json' },
    }),
  })
  if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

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
