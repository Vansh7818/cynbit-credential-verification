"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle2, AlertCircle, ArrowLeft, ExternalLink } from "lucide-react";
import {
  createCertificateSchema,
  type CreateCertificateFormValues,
  type CreateCertificateInput,
} from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Label, FieldError } from "@/components/ui/FormControls";
import { Card } from "@/components/ui/Display";

interface IssuedResult {
  id: string;
  certificateId: string;
  holderName: string;
  integrityHash: string;
}

export default function IssueCertificatePage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [issued, setIssued] = useState<IssuedResult | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCertificateFormValues, unknown, CreateCertificateInput>({
    resolver: zodResolver(createCertificateSchema),
    defaultValues: {
      certificateId: "",
      holderName: "",
      programTitle: "",
      issuerName: "BitElevate (Demo Prototype)",
      credentialType: "Internship Completion",
      issueDate: today,
      completionDate: "",
      expiresAt: "",
      description: "",
      internalNotes: "",
    },
  });

  async function onSubmit(values: CreateCertificateInput) {
    setServerError(null);
    setIssued(null);

    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data?.error?.message || "Failed to issue certificate.");
        return;
      }

      setIssued(data.certificate as IssuedResult);
      reset({
        certificateId: "",
        holderName: "",
        programTitle: values.programTitle,
        issuerName: values.issuerName,
        credentialType: values.credentialType,
        issueDate: today,
        completionDate: "",
        expiresAt: "",
        description: "",
        internalNotes: "",
      });
    } catch {
      setServerError("Network error occurred while issuing certificate.");
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/certificates"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 hover:text-navy-900 mb-3"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Certificates
        </Link>
        <h1 className="text-2xl font-bold text-navy-900">Issue New Certificate</h1>
        <p className="text-sm text-slate-600 mt-1">
          Generates a SHA-256 integrity hash and logs the issuance inside a single PostgreSQL transaction.
        </p>
      </div>

      {issued && (
        <Card className="p-5 border-emerald-200 bg-emerald-50/70">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-semibold text-emerald-900">
                Certificate Issued Successfully
              </h2>
              <p className="text-xs text-emerald-800 mt-1">
                ID: <span className="font-mono font-semibold">{issued.certificateId}</span> —{" "}
                {issued.holderName}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <Link
                  href={`/certificate/${encodeURIComponent(issued.certificateId)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  Open Public Certificate
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/admin/certificates/${issued.id}`}
                  className="inline-flex items-center rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-50"
                >
                  View Admin Record
                </Link>
              </div>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="holderName">Holder Name *</Label>
              <Input
                id="holderName"
                {...register("holderName")}
                placeholder="e.g. Priya Kapoor (Demo)"
                aria-invalid={Boolean(errors.holderName)}
              />
              <FieldError message={errors.holderName?.message} />
            </div>

            <div>
              <Label htmlFor="certificateId">Certificate ID (Optional)</Label>
              <Input
                id="certificateId"
                {...register("certificateId")}
                placeholder="Auto-generated if left blank"
                className="font-mono uppercase"
                aria-invalid={Boolean(errors.certificateId)}
              />
              <FieldError message={errors.certificateId?.message} />
            </div>
          </div>

          <div>
            <Label htmlFor="programTitle">Program / Course Title *</Label>
            <Input
              id="programTitle"
              {...register("programTitle")}
              placeholder="e.g. Full Stack Engineering Lab — 60-Day Sprint"
              aria-invalid={Boolean(errors.programTitle)}
            />
            <FieldError message={errors.programTitle?.message} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="issuerName">Issuer Name *</Label>
              <Input
                id="issuerName"
                {...register("issuerName")}
                aria-invalid={Boolean(errors.issuerName)}
              />
              <FieldError message={errors.issuerName?.message} />
            </div>

            <div>
              <Label htmlFor="credentialType">Credential Type *</Label>
              <Input
                id="credentialType"
                {...register("credentialType")}
                aria-invalid={Boolean(errors.credentialType)}
              />
              <FieldError message={errors.credentialType?.message} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="issueDate">Issue Date *</Label>
              <Input
                id="issueDate"
                type="date"
                {...register("issueDate")}
                aria-invalid={Boolean(errors.issueDate)}
              />
              <FieldError message={errors.issueDate?.message} />
            </div>

            <div>
              <Label htmlFor="completionDate">Completion Date</Label>
              <Input
                id="completionDate"
                type="date"
                {...register("completionDate")}
                aria-invalid={Boolean(errors.completionDate)}
              />
              <FieldError message={errors.completionDate?.message} />
            </div>

            <div>
              <Label htmlFor="expiresAt">Expiration Date</Label>
              <Input
                id="expiresAt"
                type="date"
                {...register("expiresAt")}
                aria-invalid={Boolean(errors.expiresAt)}
              />
              <FieldError message={errors.expiresAt?.message} />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Public Description (Optional)</Label>
            <Textarea
              id="description"
              rows={3}
              {...register("description")}
              placeholder="Summary of skills or milestones demonstrated…"
              aria-invalid={Boolean(errors.description)}
            />
            <FieldError message={errors.description?.message} />
          </div>

          <div>
            <Label htmlFor="internalNotes">Internal Notes (Private — Admin Only)</Label>
            <Textarea
              id="internalNotes"
              rows={2}
              {...register("internalNotes")}
              placeholder="Never displayed on public verification pages."
              aria-invalid={Boolean(errors.internalNotes)}
            />
            <FieldError message={errors.internalNotes?.message} />
          </div>

          <div className="pt-2 flex flex-wrap justify-end gap-3">
            <Link
              href="/admin/certificates"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy-800 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Issuing…
                </>
              ) : (
                "Issue Certificate"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
