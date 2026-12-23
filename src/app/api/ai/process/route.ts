import { NextResponse } from "next/server";

async function fetchTimed(url: string, init: RequestInit = {}, ms = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  try {
    const { task, text, option } = await req.json();
    const input = String(text || "").trim();
    if (!input) {
      return NextResponse.json({ error: "Please enter some text first." }, { status: 400 });
    }

    const prompts: Record<string, string> = {
      paraphrase: `Paraphrase the following text clearly while keeping the exact meaning. Return only the paraphrased text:\n\n${input}`,
      grammar: `Fix all grammar, spelling, and punctuation errors in the text below. Return only the corrected text:\n\n${input}`,
      rewrite: `Rewrite the text below in a ${option || "Professional"} tone. Return only the rewritten text:\n\n${input}`,
      summarize: `Summarize the text below into 3 to 5 clear, short bullet points:\n\n${input}`,
      pidgin: `Translate the text/advert below into natural, catchy Nigerian Pidgin English suitable for social media captions. Return only the Pidgin version:\n\n${input}`,
      ng_translate: `Translate the business message below from English into natural ${option || "Yoruba"}. Return only the translation:\n\n${input}`,
      global_translate: `Translate the text below from English into natural ${option || "French"}. Return only the translation:\n\n${input}`,
      cover_letter: `Write a crisp, persuasive job cover letter based on these details:\n\n${input}`,
    };

    const prompt = prompts[task] || input;

    // 1. Try Groq FIRST (usually responds in < 0.6s)
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      try {
        const res = await fetchTimed(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
            body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: prompt }] }),
          },
          5000
        );
        if (res.ok) {
          const data = await res.json();
          const out = data?.choices?.[0]?.message?.content;
          if (out) return NextResponse.json({ result: String(out).trim(), engine: "groq" });
        }
      } catch {
        // Move cleanly to next provider
      }
    }

    // 2. Try Gemini
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const res = await fetchTimed(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          },
          5000
        );
        if (res.ok) {
          const data = await res.json();
          const out = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (out) return NextResponse.json({ result: String(out).trim(), engine: "gemini" });
        }
      } catch {
        // Move cleanly to free translation fallback
      }
    }

    // 3. Free live translation backups for Spanish / French / Portuguese
    if (task === "global_translate") {
      const langMap: Record<string, string> = { Spanish: "es", French: "fr", Portuguese: "pt" };
      const target = langMap[option] || "fr";

      try {
        const mmRes = await fetchTimed(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(input.slice(0, 480))}&langpair=en|${target}`,
          {},
          4500
        );
        if (mmRes.ok) {
          const mmData = await mmRes.json();
          const translated = mmData?.responseData?.translatedText;
          if (translated && !String(translated).includes("MYMEMORY WARNING")) {
            return NextResponse.json({ result: String(translated), engine: "mymemory" });
          }
        }
      } catch {
        // Try Lingva backup
      }

      try {
        const lvRes = await fetchTimed(
          `https://lingva.ml/api/v1/en/${target}/${encodeURIComponent(input.slice(0, 480))}`,
          {},
          4500
        );
        if (lvRes.ok) {
          const lvData = await lvRes.json();
          if (lvData?.translation) {
            return NextResponse.json({ result: String(lvData.translation), engine: "lingva" });
          }
        }
      } catch {
        // Fall back to client offline dictionary
      }
    }

    return NextResponse.json({ fallback: true });
  } catch {
    return NextResponse.json({ fallback: true });
  }
}