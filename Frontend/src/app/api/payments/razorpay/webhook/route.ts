import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ddbQuery, ddbUpdate, nowIso } from "@/lib/db";
import type { PaymentItem } from "@/lib/db-types";

/**
 * Signed Razorpay Webhook Handler (Phase 8)
 * Verifies X-Razorpay-Signature using HMAC-SHA256 and updates Payment idempotently.
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Razorpay webhook secret is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const event = payload?.event as string | undefined;
    const orderId = payload?.payload?.payment?.entity?.order_id as string | undefined;
    const paymentId = payload?.payload?.payment?.entity?.id as string | undefined;

    if (orderId && (event === "payment.captured" || event === "payment.failed")) {
      const payments = await ddbQuery<PaymentItem>({
        indexName: "GSI1",
        pkValue: `ORDER#${orderId}`,
      });
      const now = nowIso();
      await Promise.all(
        payments.map((p) =>
          ddbUpdate({
            pk: p.PK,
            sk: p.SK,
            updates: {
              status: event === "payment.captured" ? "CAPTURED" : "FAILED",
              ...(event === "payment.captured" && paymentId
                ? { gatewayPaymentId: paymentId }
                : {}),
              webhookVerified: true,
              updatedAt: now,
            },
          })
        )
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Malformed webhook payload" }, { status: 400 });
  }
}
