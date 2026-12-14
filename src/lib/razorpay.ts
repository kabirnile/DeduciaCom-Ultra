export function isUsingDemoRazorpayKeys(): boolean {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || "";
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  return (
    !keyId ||
    !secret ||
    keyId === "rzp_test_DeduciaDemoKey123" ||
    secret === "deducia_test_secret_replace_me"
  );
}
