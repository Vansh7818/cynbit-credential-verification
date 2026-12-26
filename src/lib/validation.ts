import { z } from "zod";

export const certificateIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(4, "Certificate ID must be at least 4 characters.")
  .max(64, "Certificate ID must be 64 characters or fewer.")
  .regex(
    /^[A-Z0-9][A-Z0-9-]*$/,
    "Certificate ID may contain only letters, numbers, and hyphens."
  );

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

const optionalDateString = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined))
  .refine(
    (val) => !val || !Number.isNaN(Date.parse(val)),
    "Please provide a valid date."
  );

export const createCertificateSchema = z
  .object({
    certificateId: z
      .string()
      .trim()
      .toUpperCase()
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined))
      .refine(
        (val) => !val || /^[A-Z0-9][A-Z0-9-]{3,63}$/.test(val),
        "Certificate ID must be 4-64 characters (letters, numbers, hyphens only)."
      ),
    holderName: z
      .string()
      .trim()
      .min(2, "Holder name must be at least 2 characters.")
      .max(120, "Holder name must be 120 characters or fewer."),
    programTitle: z
      .string()
      .trim()
      .min(3, "Program title must be at least 3 characters.")
      .max(180, "Program title must be 180 characters or fewer."),
    issuerName: z
      .string()
      .trim()
      .min(2, "Issuer name must be at least 2 characters.")
      .max(120, "Issuer name must be 120 characters or fewer.")
      .default("BitElevate (Demo Prototype)"),
    credentialType: z
      .string()
      .trim()
      .min(2, "Credential type is required.")
      .max(80)
      .default("Internship Completion"),
    description: z
      .string()
      .trim()
      .max(600, "Description must be 600 characters or fewer.")
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
    issueDate: z
      .string()
      .trim()
      .min(1, "Issue date is required.")
      .refine((val) => !Number.isNaN(Date.parse(val)), "Provide a valid issue date."),
    completionDate: optionalDateString,
    expiresAt: optionalDateString,
    internalNotes: z
      .string()
      .trim()
      .max(500, "Internal notes must be 500 characters or fewer.")
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
  })
  .superRefine((data, ctx) => {
    if (data.expiresAt) {
      const issue = new Date(data.issueDate).getTime();
      const expiry = new Date(data.expiresAt).getTime();
      if (expiry <= issue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expiresAt"],
          message: "Expiration date must be after the issue date.",
        });
      }
    }
  });

export const revokeCertificateSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(8, "Please provide a clear revocation reason (at least 8 characters).")
    .max(300, "Revocation reason must be 300 characters or fewer."),
});

export const csvRowSchema = z
  .object({
    certificateId: z
      .string()
      .trim()
      .toUpperCase()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine(
        (v) => !v || /^[A-Z0-9][A-Z0-9-]{3,63}$/.test(v),
        "Invalid certificateId format."
      ),
    holderName: z.string().trim().min(2, "holderName is required.").max(120),
    programTitle: z.string().trim().min(3, "programTitle is required.").max(180),
    issuerName: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : "BitElevate (Demo Prototype)")),
    credentialType: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : "Internship Completion")),
    issueDate: z
      .string()
      .trim()
      .min(1, "issueDate is required.")
      .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid issueDate (use YYYY-MM-DD)."),
    expiresAt: optionalDateString,
    description: z
      .string()
      .trim()
      .max(600)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
  })
  .superRefine((row, ctx) => {
    if (row.expiresAt && new Date(row.expiresAt).getTime() <= new Date(row.issueDate).getTime()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expiresAt"],
        message: "expiresAt must be after issueDate.",
      });
    }
  });

export type CreateCertificateFormValues = z.input<typeof createCertificateSchema>;
export type CreateCertificateInput = z.infer<typeof createCertificateSchema>;
export type RevokeCertificateInput = z.infer<typeof revokeCertificateSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CsvRowInput = z.infer<typeof csvRowSchema>;
