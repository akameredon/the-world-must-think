import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
const allowedAmounts = new Set([1000, 2000, 5000, 10000, 25000]);
export async function POST(request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Reader contributions are not open yet. Please check back soon." }, { status: 503 });
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const amount = Number(body.amount);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (!allowedAmounts.has(amount)) return NextResponse.json({ error: "Choose one of the listed contribution amounts." }, { status: 400 });
    const reference = "twmmt_" + randomUUID().replace(/-/g, "");
    const origin = new URL(request.url).origin;
    const response = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" }, body: JSON.stringify({ email, amount: amount * 100, currency: "NGN", reference, callback_url: origin + "/support/thanks" }), cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.status || !result.data?.authorization_url) return NextResponse.json({ error: "Paystack could not initialize this payment. Please try again later." }, { status: 502 });
    return NextResponse.json({ authorization_url: result.data.authorization_url });
  } catch { return NextResponse.json({ error: "Unable to start payment. Please try again." }, { status: 500 }); }
}
export async function GET(request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
  const reference = new URL(request.url).searchParams.get("reference") || "";
  if (!/^twmmt_[a-f0-9]{32}$/.test(reference)) return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });
  try {
    const response = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), { headers: { Authorization: "Bearer " + secret }, cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.status) return NextResponse.json({ error: "Unable to verify this payment." }, { status: 502 });
    const data = result.data;
    return NextResponse.json({ status: data.status, amount: data.amount, currency: data.currency, paid_at: data.paid_at, email: data.customer?.email, reference: data.reference });
  } catch { return NextResponse.json({ error: "Payment verification failed. Please refresh and try again." }, { status: 500 }); }
}