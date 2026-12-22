import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { imageBase64, mimeType } = await req.json();
    if (!imageBase64 || typeof imageBase64 !== "string") {
      return NextResponse.json({ error: "Missing image data." }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return NextResponse.json({ fallback: true });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: "Extract all readable text from this screenshot or photo accurately, preserving line breaks. Return only the extracted text." },
                { inlineData: { mimeType: mimeType || "image/jpeg", data: imageBase64 } },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(10000),
      }
    );

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) return NextResponse.json({ text: text.trim() });

    return NextResponse.json({ fallback: true });
  } catch {
    return NextResponse.json({ fallback: true });
  }
}