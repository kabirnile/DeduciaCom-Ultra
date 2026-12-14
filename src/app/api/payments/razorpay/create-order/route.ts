import crypto from "crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getActiveSession } from "@/lib/server-session";
import { recordSubscriptionOrder } from "@/lib/workspace-store";
import {
  resolvePlanPricing,
  type BillingCycle,
  type PaidPlanId,
} from "@/data/plans";

import { isUsingDemoRazorpayKeys } from "@/lib/razorpay";

export async function POST(request: Request) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required before checkout." },
      { status: 401 }
    );
  }

  let body: {
    planId?: string;
    billingCycle?: string;
    credits?: number;
  };

  try {
    body = (await request.json()) as {
      planId?: string;
      billingCycle?: string;
      credits?: number;
    };
  } catch {
    return NextResponse.json({ error: "Invalid request JSON." }, { status: 400 });
  }

  const planId: PaidPlanId = body.planId === "business" ? "business" : "pro";
  const billingCycle: BillingCycle =
    body.billingCycle === "yearly" ? "yearly" : "monthly";
  const pricing = resolvePlanPricing(
    planId,
    Number(body.credits) || (planId === "pro" ? 100 : 500),
    billingCycle
  );

  if (!pricing) {
    return NextResponse.json({ error: "Invalid plan selection." }, { status: 400 });
  }

  const amountPaise = pricing.chargeTotalInr * 100;
  const keyId =
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    "rzp_test_DeduciaDemoKey123";

  if (isUsingDemoRazorpayKeys()) {
    const orderId = `order_deducia_test_${crypto.randomBytes(6).toString("hex")}`;
    await recordSubscriptionOrder(session.id, {
      plan: pricing.planId,
      billingCycle,
      razorpayOrderId: orderId,
      amountInr: pricing.chargeTotalInr,
    });

    return NextResponse.json({
      mode: "simulator",
      keyId,
      orderId,
      amountPaise,
      amountInr: pricing.chargeTotalInr,
      currency: "INR",
      planId: pricing.planId,
      credits: pricing.credits,
      billingCycle,
    });
  }

  try {
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: process.env.RAZORPAY_KEY_SECRET!.trim(),
    });

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `ded_${session.id.slice(0, 12)}_${Date.now()}`,
      notes: {
        userId: session.id,
        planId: pricing.planId,
        credits: String(pricing.credits),
        billingCycle,
      },
    });

    await recordSubscriptionOrder(session.id, {
      plan: pricing.planId,
      billingCycle,
      razorpayOrderId: order.id,
      amountInr: pricing.chargeTotalInr,
    });

    return NextResponse.json({
      mode: "razorpay",
      keyId,
      orderId: order.id,
      amountPaise: order.amount,
      amountInr: pricing.chargeTotalInr,
      currency: "INR",
      planId: pricing.planId,
      credits: pricing.credits,
      billingCycle,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to initialize Razorpay order.",
      },
      { status: 500 }
    );
  }
}
