import type { Metadata } from "next";
import { VerifyLookupForm } from "@/components/verify/VerifyLookupForm";
import { Card } from "@/components/ui/Display";

export const metadata: Metadata = {
  title: "Verify a Credential",
  description:
    "Verify a BitElevate demo certificate using its unique Certificate ID against PostgreSQL and canonical SHA-256 integrity checks.",
};

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const sp = await searchParams;
  const initialId = typeof sp.id === "string" ? sp.id.toUpperCase() : "";

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 mb-2">
          Public Verification Portal
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-navy-900 mb-3">
          Verify a Credential
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
          Enter a Certificate ID below to check its current status (Valid, Revoked,
          Expired, Not Found, or Integrity Error) directly against the database.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <VerifyLookupForm initialId={initialId} />
      </Card>
    </div>
  );
}
