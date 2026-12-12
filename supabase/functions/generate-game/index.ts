import { callGemini, corsHeaders } from '../_shared/gemini.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const { grade, semester, subject, lesson, template } = await req.json()
    const prompt = `أنت معلم خبير في منهج دولة قطر. أنشئ 12 سؤال اختيار من متعدد عن درس «${lesson}» في مادة ${subject} للصف ${grade} (الفصل ${semester})، لقالب لعبة «${template}».

- وزّع الأسئلة على 3 مستويات صعوبة (4 سهل، 4 متوسط، 4 متقدم) بالترتيب من الأسهل للأصعب.
- لكل سؤال 4 خيارات، واحد فقط صحيح.
- اكتب بالعربية الفصحى السليمة.

أخرج JSON فقط بهذه البنية:
{"questions": [{"q": "نص السؤال", "options": ["أ","ب","ج","د"], "correct": 0}]}
حيث correct هو رقم الخيار الصحيح (0 إلى 3).`
    const raw = await callGemini(prompt)
    const parsed = JSON.parse(raw.replace(/```json|```/g, ''))
    return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
