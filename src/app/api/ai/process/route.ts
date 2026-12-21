import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { task, text, option } = await req.json();
    const input = String(text || "").trim();
    if (!input) return NextResponse.json({ error: "Please enter some text first." }, { status: 400 });

    const prompts: Record<string, string> = {
      paraphrase: `Paraphrase the text below clearly while keeping the exact meaning. Return ONLY the paraphrased text:\n\n${input}`,
      grammar: `Fix all grammar, spelling, and punctuation errors in the text below. Return ONLY the corrected text:\n\n${input}`,
      rewrite: `Rewrite the text below in a ${option || "Professional"} tone. Return ONLY the rewritten text:\n\n${input}`,
      summarize: `Summarize the text below into 3 to 5 clear bullet points:\n\n${input}`,
      pidgin: `Translate ONLY the exact text below into natural Nigerian Pidgin English. Return ONLY the Pidgin translation:\n\n${input}`,
      ng_translate: `Translate ONLY the exact text below from English into natural ${option || "Yoruba"}. Do not add greetings or extra text. Return ONLY the translation:\n\n${input}`,
      global_translate: `Translate ONLY the exact text below into natural ${option || "French"}. Return ONLY the translation:\n\n${input}`,
      cover_letter: `Write a crisp, persuasive job cover letter based on these details:\n\n${input}`,
    };

    const prompt = prompts[task] || input;

    // 1. Try Groq first (fastest, ~0.4s response)
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
          body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: prompt }] }),
          signal: AbortSignal.timeout(5000),
        });
        if (res.ok) {
          const data = await res.json();
          const out = data?.choices?.[0]?.message?.content;
          if (out) return NextResponse.json({ result: out.trim(), engine: "groq" });
        }
      } catch {
        // Move to Gemini
      }
    }

    // 2. Try Gemini 3.6 Flash (current stable free-tier model)
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
            signal: AbortSignal.timeout(5000),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const out = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (out) return NextResponse.json({ result: out.trim(), engine: "gemini" });
        }
      } catch {
        // Move to MyMemory
      }
    }

    // 3. Free live translation via MyMemory (supports Yoruba, Hausa, Igbo, Spanish, French, Portuguese)
    if (task === "ng_translate" || task === "global_translate") {
      const langMap: Record<string, string> = {
        Yoruba: "yo", Hausa: "ha", Igbo: "ig",
        Spanish: "es", French: "fr", Portuguese: "pt",
      };
      const target = langMap[option];
      if (target) {
        const mmRes = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(input.slice(0, 480))}&langpair=en|${target}`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (mmRes.ok) {
          const mmData = await mmRes.json();
          const translated = mmData?.responseData?.translatedText;
          if (translated) return NextResponse.json({ result: translated, engine: "mymemory" });
        }
      }
    }

    return NextResponse.json({ fallback: true });
  } catch {
    return NextResponse.json({ fallback: true });
  }
}