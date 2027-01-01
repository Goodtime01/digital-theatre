import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, callbackUrl } = await req.json();
    const cleanEmail = String(email || "").trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
    if (ownerEmail && cleanEmail.toLowerCase() === ownerEmail) {
      return NextResponse.json({ owner: true, active: true });
    }

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      return NextResponse.json({ error: "Paystack key not configured on server." }, { status: 500 });
    }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: cleanEmail,
        amount: 450000, // ₦4,500 (~$3/mo)
        currency: "NGN",
        callback_url: callbackUrl,
        metadata: { plan: "hustler_pro_monthly" },
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.status) {
      return NextResponse.json({ error: data?.message || "Could not start Paystack payment." }, { status: 400 });
    }
    return NextResponse.json({
      url: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch {
    return NextResponse.json({ error: "Payment initialization failed." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference");
    const email = searchParams.get("email")?.trim() || "";

    const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
    const ownerCode = process.env.OWNER_SECRET_CODE?.trim();
    if (
      (ownerEmail && email.toLowerCase() === ownerEmail) ||
      (ownerCode && email === ownerCode)
    ) {
      return NextResponse.json({ active: true, owner: true });
    }

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return NextResponse.json({ active: false, owner: false });

    if (reference) {
      const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { Authorization: `Bearer ${secret}` },
      });
      const data = await res.json();
      const paid = data?.status && data?.data?.status === "success";
      return NextResponse.json({ active: Boolean(paid), owner: false, email: data?.data?.customer?.email || "" });
    }

    if (email) {
      const res = await fetch("https://api.paystack.co/transaction?status=success&perPage=50", {
        headers: { Authorization: `Bearer ${secret}` },
      });
      const data = await res.json();
      const target = email.toLowerCase();
      const thirtyOneDaysAgo = Date.now() - 31 * 86400 * 1000;
      const found = Array.isArray(data?.data) && data.data.some(
        (tx: { customer?: { email?: string }; paid_at?: string }) =>
          tx.customer?.email?.toLowerCase() === target && new Date(tx.paid_at || 0).getTime() > thirtyOneDaysAgo
      );
      return NextResponse.json({ active: Boolean(found), owner: false });
    }

    return NextResponse.json({ active: false, owner: false });
  } catch {
    return NextResponse.json({ active: false, owner: false });
  }
}