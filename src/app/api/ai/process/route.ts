import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { task, text, option } = await req.json();
    const input = String(text || "").trim();
    if (!input) return NextResponse.json({ error: "Please enter some text first." }, { status: 400 });

    const prompts: Record<string, string> = {
      paraphrase: `Paraphrase the following text clearly while keeping the exact meaning. Return only the paraphrased text:\n\n${input}`,
      grammar: `Fix all grammar, spelling, and punctuation errors in the text below. Return only the corrected text:\n\n${input}`,
      rewrite: `Rewrite the text below in a ${option || "Professional"} tone. Return only the rewritten text:\n\n${input}`,
      summarize: `Summarize the text below into 3 to 5 clear, short bullet points:\n\n${input}`,
      pidgin: `Translate the text/advert below into natural, catchy Nigerian Pidgin English suitable for social media captions and customers. Return only the Pidgin version:\n\n${input}`,
      ng_translate: `Translate the business message below from English into natural ${option || "Yoruba"}. Return only the translation:\n\n${input}`,
      global_translate: `Translate the text below into natural ${option || "French"}. Return only the translation:\n\n${input}`,
      cover_letter: `Write a crisp, persuasive job cover letter based on these details:\n\n${input}`,
    };
    const prompt = prompts[task] || input;

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          signal: AbortSignal.timeout(12000),
        }
      );
      const data = await res.json();
      const out = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (out) return NextResponse.json({ result: out.trim(), engine: "ai" });
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: prompt }] }),
        signal: AbortSignal.timeout(12000),
      });
      const data = await res.json();
      const out = data?.choices?.[0]?.message?.content;
      if (out) return NextResponse.json({ result: out.trim(), engine: "ai" });
    }

    if (task === "global_translate") {
      const langMap: Record<string, string> = { Spanish: "es", French: "fr", Portuguese: "pt" };
      const target = langMap[option] || "fr";
      const mmRes = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(input.slice(0, 480))}&langpair=en|${target}`,
        { signal: AbortSignal.timeout(6000) }
      );
      const mmData = await mmRes.json();
      const translated = mmData?.responseData?.translatedText;
      if (translated) return NextResponse.json({ result: translated, engine: "live" });
    }

    return NextResponse.json({ fallback: true });
  } catch {
    return NextResponse.json({ fallback: true });
  }
}