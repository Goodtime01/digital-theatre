import { NextResponse } from "next/server";

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "rb.gy", "cutt.ly", "is.gd", "shorturl.at", "ow.ly"];
const RISKY_TLDS = [".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top", ".click", ".buzz", ".work", ".loan"];
const IMPERSONATED_BRANDS = [
  "paypal", "opay", "kuda", "palmpay", "moniepoint", "gtbank", "zenith", "accessbank",
  "firstbank", "uba", "mtn", "airtel", "whatsapp", "instagram", "facebook", "binance",
  "coinbase", "amazon", "apple", "microsoft", "google", "netflix", "dhl", "fedex"
];
const SCAM_KEYWORDS = ["free-data", "giveaway", "bonus", "claim-now", "verify-account", "urgent", "airdrop", "bvn", "nin-update", "promo-win"];

export async function POST(req: Request) {
  try {
    const { url: rawInput } = await req.json();
    let input = String(rawInput || "").trim();
    if (!input) return NextResponse.json({ error: "Please enter a link to check." }, { status: 400 });
    if (!/^https?:\/\//i.test(input)) input = "https://" + input;

    let parsed: URL;
    try {
      parsed = new URL(input);
    } catch {
      return NextResponse.json({ error: "That does not look like a valid web link." }, { status: 400 });
    }

    const host = parsed.hostname.toLowerCase();
    const fullLower = parsed.href.toLowerCase();
    const flags: string[] = [];
    let score = 0;

    if (parsed.protocol !== "https:") {
      score += 20;
      flags.push("Uses insecure HTTP instead of HTTPS.");
    }
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      score += 45;
      flags.push("Uses a raw IP address instead of a domain name.");
    }
    if (host.includes("xn--")) {
      score += 40;
      flags.push("Uses Punycode characters (look-alike domain trick).");
    }
    if (parsed.username || parsed.password) {
      score += 40;
      flags.push("Contains hidden login credentials (@ symbol).");
    }
    if (RISKY_TLDS.some((tld) => host.endsWith(tld))) {
      score += 25;
      flags.push("Uses a domain extension frequently abused by scammers.");
    }
    if (SHORTENERS.some((s) => host === s || host.endsWith("." + s))) {
      score += 15;
      flags.push("Link shortener hides the real destination website.");
    }

    for (const brand of IMPERSONATED_BRANDS) {
      if (fullLower.includes(brand) && !host.endsWith(`${brand}.com`) && !host.endsWith(`${brand}.ng`) && !host.endsWith(`${brand}.co`)) {
        score += 35;
        flags.push(`Mentions "${brand}" on an unofficial domain (${host}).`);
        break;
      }
    }

    const matchedScamWords = SCAM_KEYWORDS.filter((w) => fullLower.includes(w));
    if (matchedScamWords.length > 0) {
      score += 25;
      flags.push(`Contains common scam phrases: ${matchedScamWords.join(", ")}.`);
    }

    let finalUrl = parsed.href;
    let reachable = false;
    try {
      const res = await fetch(parsed.href, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(4500) });
      finalUrl = res.url || parsed.href;
      reachable = true;
      if (finalUrl !== parsed.href) flags.push(`Redirects to: ${finalUrl}`);
    } catch {
      flags.push("Could not verify live server response (site may be down or blocking checks).");
    }

    const gsbKey = process.env.GOOGLE_SAFE_BROWSING_KEY;
    if (gsbKey) {
      try {
        const gsbRes = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${gsbKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client: { clientId: "hustler-tools", clientVersion: "1.0" },
            threatInfo: {
              threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
              platformTypes: ["ANY_PLATFORM"],
              threatEntryTypes: ["URL"],
              threatEntries: [{ url: finalUrl }],
            },
          }),
          signal: AbortSignal.timeout(4000),
        });
        const gsbData = await gsbRes.json();
        if (gsbData?.matches?.length) {
          score = 100;
          flags.unshift("BLOCKED BY GOOGLE SAFE BROWSING: Known phishing or malware site!");
        }
      } catch {
        // Ignore GSB timeout
      }
    }

    const clampedScore = Math.min(100, score);
    const verdict = clampedScore >= 50 ? "High Risk — Likely Scam" : clampedScore >= 20 ? "Suspicious — Be Careful" : "Looks Safe";

    return NextResponse.json({
      verdict,
      riskScore: clampedScore,
      host,
      finalUrl,
      reachable,
      flags: flags.length ? flags : ["No obvious phishing patterns found. Always verify before entering PINs."],
    });
  } catch {
    return NextResponse.json({ error: "Failed to inspect link." }, { status: 500 });
  }
}