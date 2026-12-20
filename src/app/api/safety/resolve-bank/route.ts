import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mode = body.mode as "nuban" | "iban";

    if (mode === "nuban") {
      const accountNumber = String(body.accountNumber || "").trim();
      const bankCode = String(body.bankCode || "").trim();
      if (!/^\d{10}$/.test(accountNumber) || !bankCode) {
        return NextResponse.json({ error: "Enter a valid 10-digit account number and select a bank." }, { status: 400 });
      }
      const paystackKey = process.env.PAYSTACK_SECRET_KEY;
      if (!paystackKey) {
        return NextResponse.json({
          liveResolved: false,
          message: "Live bank name lookup needs PAYSTACK_SECRET_KEY in Render Environment Variables.",
        });
      }
      const res = await fetch(
        `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(accountNumber)}&bank_code=${encodeURIComponent(bankCode)}`,
        { headers: { Authorization: `Bearer ${paystackKey}` }, signal: AbortSignal.timeout(8000) }
      );
      const data = await res.json();
      if (!res.ok || !data.status) {
        return NextResponse.json({ error: data?.message || "Could not verify this account number." }, { status: 400 });
      }
      return NextResponse.json({
        liveResolved: true,
        accountName: data.data.account_name,
        accountNumber: data.data.account_number,
      });
    }

    if (mode === "iban") {
      const iban = String(body.iban || "").replace(/\s+/g, "").toUpperCase();
      const res = await fetch(`https://openiban.com/validate/${encodeURIComponent(iban)}?getBIC=true&validateBankCode=true`, {
        signal: AbortSignal.timeout(6000),
      });
      const data = await res.json();
      return NextResponse.json({
        liveResolved: true,
        valid: Boolean(data.valid),
        bankName: data?.bankData?.name || "Unknown Bank",
        bic: data?.bankData?.bic || "N/A",
        city: data?.bankData?.city || "",
      });
    }

    return NextResponse.json({ error: "Invalid lookup mode" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Bank verification request failed." }, { status: 500 });
  }
}