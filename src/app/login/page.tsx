import React, { Suspense } from "react";
import { AuthCard } from "@/components/AuthCard";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-full bg-[#000000]" />}>
      <AuthCard mode="login" />
    </Suspense>
  );
}
