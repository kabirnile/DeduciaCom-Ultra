import crypto from "crypto";
import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/server-session";
import { activateUserSubscription } from "@/lib/workspace-store";
import { resolvePlanPricing, type PaidPlanId } from "@/data/plans";
import { isUsingDemoRazorpayKeys } from "@/lib/razorpay";

export async function POST(request: Request) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: {
    mode?: string;
    simulateResult?: "success" | "failure";
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    planId?: string;
    credits?: number;
    billingCycle?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const orderId = body.razorpay_order_id?.trim() || "";
  if (!orderId) {
    return NextResponse.json({ error: "Missing Razorpay order ID." }, { status: 400 });
  }

  const planId: PaidPlanId = body.planId === "business" ? "business" : "pro";
  const billingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
  const pricing = resolvePlanPricing(
    planId,
    Number(body.credits) || (planId === "pro" ? 100 : 500),
    billingCycle
  );

  if (!pricing) {
    return NextResponse.json({ error: "Invalid plan metadata." }, { status: 400 });
  }

  if (body.mode === "simulator") {
    if (!isUsingDemoRazorpayKeys()) {
      return NextResponse.json(
        { error: "Test simulator disabled while live Razorpay keys are configured." },
        { status: 403 }
      );
    }

    if (body.simulateResult === "failure") {
      return NextResponse.json(
        { error: "Simulated payment declined in Razorpay Test Mode." },
        { status: 402 }
      );
    }

    const simulatedPaymentId = `pay_deducia_test_${crypto
      .randomBytes(6)
      .toString("hex")}`;

    await activateUserSubscription(session.id, {
      plan: pricing.planId,
      creditsToAdd: pricing.credits,
      storageLimitMb: pricing.storageLimitMb,
      razorpayOrderId: orderId,
      razorpayPaymentId: simulatedPaymentId,
    });

    return NextResponse.json({
      ok: true,
      plan: pricing.planId,
      creditsAdded: pricing.credits,
      paymentId: simulatedPaymentId,
      redirectTo: "/studio",
    });
  }

  const paymentId = body.razorpay_payment_id?.trim() || "";
  const signature = body.razorpay_signature?.trim() || "";
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";

  if (!paymentId || !signature || !secret) {
    return NextResponse.json(
      { error: "Missing Razorpay signature verification fields." },
      { status: 400 }
    );
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const valid =
    expected.length === signature.length &&
    crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(signature, "utf8")
    );

  if (!valid) {
    return NextResponse.json(
      { error: "Invalid Razorpay payment signature." },
      { status: 400 }
    );
  }

  await activateUserSubscription(session.id, {
    plan: pricing.planId,
    creditsToAdd: pricing.credits,
    storageLimitMb: pricing.storageLimitMb,
    razorpayOrderId: orderId,
    razorpayPaymentId: paymentId,
  });

  return NextResponse.json({
    ok: true,
    plan: pricing.planId,
    creditsAdded: pricing.credits,
    paymentId,
    redirectTo: "/studio",
  });
}
