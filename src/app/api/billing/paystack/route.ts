import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, callbackUrl } = await req.json();
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      return NextResponse.json({ error: "Paystack key not configured." }, { status: 500 });
    }
    if (!email || !String(email).includes("@")) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: String(email).trim(),
        amount: 450000,
        currency: "NGN",
        callback_url: callbackUrl,
        metadata: { plan: "hustler_pro_monthly" },
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.status) {
      return NextResponse.json(
        { error: data?.message || "Could not start Paystack payment." },
        { status: 400 }
      );
    }
    return NextResponse.json({ url: data.data.authorization_url });
  } catch {
    return NextResponse.json({ error: "Payment initialization failed." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference");
    const email = searchParams.get("email")?.trim() || "";

    // Owner Unlimited Unlock (checks server-only OWNER_SECRET_CODE or OWNER_EMAIL)
    const ownerCode = process.env.OWNER_SECRET_CODE?.trim();
    const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
    if (
      (ownerCode && email === ownerCode) ||
      (ownerEmail && email.toLowerCase() === ownerEmail)
    ) {
      return NextResponse.json({ active: true, owner: true });
    }

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return NextResponse.json({ active: false });

    if (reference) {
      const res = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        { headers: { Authorization: `Bearer ${secret}` } }
      );
      const data = await res.json();
      const paid = data?.status && data?.data?.status === "success";
      return NextResponse.json({
        active: Boolean(paid),
        email: data?.data?.customer?.email || "",
      });
    }

    if (email) {
      const res = await fetch("https://api.paystack.co/transaction?status=success&perPage=50", {
        headers: { Authorization: `Bearer ${secret}` },
      });
      const data = await res.json();
      const target = email.toLowerCase();
      const thirtyOneDaysAgo = Date.now() - 31 * 86400 * 1000;
      const found =
        Array.isArray(data?.data) &&
        data.data.some(
          (tx: { customer?: { email?: string }; paid_at?: string }) =>
            tx.customer?.email?.toLowerCase() === target &&
            new Date(tx.paid_at || 0).getTime() > thirtyOneDaysAgo
        );
      return NextResponse.json({ active: Boolean(found) });
    }

    return NextResponse.json({ active: false });
  } catch {
    return NextResponse.json({ active: false });
  }
}