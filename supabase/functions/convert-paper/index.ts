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
      generationConfig: { temperature: 0.3, responseMimeType: 'application/json' },
    }),
  })
  if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const { text, grade, subject } = await req.json()
    const prompt = `حوّل أسئلة ورقة المراجعة التالية (مادة ${subject}، الصف ${grade}) إلى أسئلة تفاعلية.

نص الورقة:
"""
${String(text).slice(0, 12000)}
"""

القواعد:
- استخرج كل سؤال واضح وحوّله لسؤال اختيار من متعدد بأربعة خيارات، واحد صحيح.
- إن كانت الورقة بلا إجابات، استنتج الإجابة الصحيحة بنفسك بعناية.
- صحّح أي خطأ لغوي في الصياغة.
- أخرج JSON فقط: {"questions": [{"q": "...", "options": ["أ","ب","ج","د"], "correct": 0}]}`
    const raw = await callGemini(prompt)
    const parsed = JSON.parse(raw.replace(/```json|```/g, ''))
    return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
