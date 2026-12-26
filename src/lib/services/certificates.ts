import { CertificateStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  computeIntegrityHash,
  generateCertificateId,
  hashClientIp,
  verifyIntegrityHash,
} from "@/lib/crypto";
import { AppError } from "@/lib/errors";
import type { CreateCertificateInput, CsvRowInput } from "@/lib/validation";

export type VerificationState =
  | "VALID"
  | "REVOKED"
  | "EXPIRED"
  | "NOT_FOUND"
  | "INTEGRITY_ERROR";

export interface PublicCertificateView {
  certificateId: string;
  holderName: string;
  programTitle: string;
  issuerName: string;
  credentialType: string;
  description: string | null;
  issueDate: string;
  completionDate: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  revocationReason: string | null;
  integrityHash: string;
  integrityValid: boolean;
  verificationState: VerificationState;
  verifiedAt: string;
}

const PUBLIC_CERTIFICATE_SELECT = {
  id: true,
  certificateId: true,
  holderName: true,
  programTitle: true,
  issuerName: true,
  credentialType: true,
  description: true,
  issueDate: true,
  completionDate: true,
  expiresAt: true,
  status: true,
  revokedAt: true,
  revocationReason: true,
  integrityHash: true,
} satisfies Prisma.CertificateSelect;

export function evaluateVerificationState(record: {
  certificateId: string;
  holderName: string;
  programTitle: string;
  issuerName: string;
  issueDate: Date;
  expiresAt: Date | null;
  status: CertificateStatus;
  integrityHash: string;
}): { state: VerificationState; integrityValid: boolean } {
  const integrityValid = verifyIntegrityHash(
    {
      certificateId: record.certificateId,
      holderName: record.holderName,
      programTitle: record.programTitle,
      issuerName: record.issuerName,
      issueDate: record.issueDate,
      expiresAt: record.expiresAt,
    },
    record.integrityHash
  );

  // Precedence: INTEGRITY_ERROR -> REVOKED -> EXPIRED -> VALID
  if (!integrityValid) {
    return { state: "INTEGRITY_ERROR", integrityValid: false };
  }

  if (record.status === CertificateStatus.REVOKED) {
    return { state: "REVOKED", integrityValid: true };
  }

  if (record.expiresAt && record.expiresAt.getTime() < Date.now()) {
    return { state: "EXPIRED", integrityValid: true };
  }

  return { state: "VALID", integrityValid: true };
}

export async function verifyCertificateById(
  rawCertificateId: string,
  options?: { source?: "web" | "qr" | "api"; clientIp?: string; logEvent?: boolean }
): Promise<{
  found: boolean;
  state: VerificationState;
  certificate: PublicCertificateView | null;
}> {
  const normalizedId = rawCertificateId.trim().toUpperCase();
  const record = await prisma.certificate.findUnique({
    where: { certificateId: normalizedId },
    select: PUBLIC_CERTIFICATE_SELECT,
  });

  if (!record) {
    return {
      found: false,
      state: "NOT_FOUND",
      certificate: null,
    };
  }

  const { state, integrityValid } = evaluateVerificationState(record);
  const verifiedAt = new Date();

  if (options?.logEvent !== false) {
    try {
      await prisma.verificationLog.create({
        data: {
          certificateId: record.id,
          result: state,
          source: options?.source || "web",
          ipHash: hashClientIp(options?.clientIp),
          verifiedAt,
        },
      });
    } catch (logErr) {
      console.error("[VERIFICATION_LOG_ERROR]", logErr);
    }
  }

  return {
    found: true,
    state,
    certificate: {
      certificateId: record.certificateId,
      holderName: record.holderName,
      programTitle: record.programTitle,
      issuerName: record.issuerName,
      credentialType: record.credentialType,
      description: record.description,
      issueDate: record.issueDate.toISOString(),
      completionDate: record.completionDate ? record.completionDate.toISOString() : null,
      expiresAt: record.expiresAt ? record.expiresAt.toISOString() : null,
      revokedAt: record.revokedAt ? record.revokedAt.toISOString() : null,
      revocationReason:
        record.status === CertificateStatus.REVOKED ? record.revocationReason : null,
      integrityHash: record.integrityHash,
      integrityValid,
      verificationState: state,
      verifiedAt: verifiedAt.toISOString(),
    },
  };
}

export async function issueCertificate(
  input: CreateCertificateInput,
  actorId: string
) {
  const certificateId = input.certificateId || generateCertificateId();
  const issueDate = new Date(input.issueDate);
  const completionDate = input.completionDate ? new Date(input.completionDate) : null;
  const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;

  const existing = await prisma.certificate.findUnique({
    where: { certificateId },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(
      409,
      "DUPLICATE_CERTIFICATE_ID",
      `Certificate ID "${certificateId}" already exists. Choose a different ID or leave blank to auto-generate.`
    );
  }

  const integrityHash = computeIntegrityHash({
    certificateId,
    holderName: input.holderName,
    programTitle: input.programTitle,
    issuerName: input.issuerName,
    issueDate,
    expiresAt,
  });

  return prisma.$transaction(async (tx) => {
    const created = await tx.certificate.create({
      data: {
        certificateId,
        holderName: input.holderName,
        programTitle: input.programTitle,
        issuerName: input.issuerName,
        credentialType: input.credentialType,
        description: input.description ?? null,
        issueDate,
        completionDate,
        expiresAt,
        internalNotes: input.internalNotes ?? null,
        status: CertificateStatus.VALID,
        integrityHash,
        issuedById: actorId,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "CERTIFICATE_ISSUED",
        entityType: "Certificate",
        entityId: created.id,
        certificateId: created.id,
        actorId,
        summary: `Issued certificate ${created.certificateId} for ${created.holderName}`,
        metadata: {
          certificateId: created.certificateId,
          programTitle: created.programTitle,
          credentialType: created.credentialType,
        },
      },
    });

    return created;
  });
}

export async function revokeCertificate(
  id: string,
  reason: string,
  actorId: string
) {
  const revokedAt = new Date();

  return prisma.$transaction(async (tx) => {
    const existing = await tx.certificate.findUnique({
      where: { id },
      select: { id: true, certificateId: true, status: true },
    });

    if (!existing) {
      throw new AppError(404, "NOT_FOUND", "Certificate record not found.");
    }

    if (existing.status === CertificateStatus.REVOKED) {
      throw new AppError(
        409,
        "ALREADY_REVOKED",
        "This certificate has already been revoked."
      );
    }

    const updated = await tx.certificate.update({
      where: { id },
      data: {
        status: CertificateStatus.REVOKED,
        revokedAt,
        revocationReason: reason,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "CERTIFICATE_REVOKED",
        entityType: "Certificate",
        entityId: updated.id,
        certificateId: updated.id,
        actorId,
        summary: `Revoked certificate ${updated.certificateId}`,
        metadata: {
          certificateId: updated.certificateId,
          reason,
        },
      },
    });

    return updated;
  });
}

export async function bulkImportCertificates(
  rows: CsvRowInput[],
  actorId: string
): Promise<{
  importedCount: number;
  skippedCount: number;
  results: Array<{
    certificateId: string;
    holderName: string;
    status: "imported" | "skipped";
    reason?: string;
  }>;
}> {
  const results: Array<{
    certificateId: string;
    holderName: string;
    status: "imported" | "skipped";
    reason?: string;
  }> = [];
  let importedCount = 0;
  let skippedCount = 0;

  await prisma.$transaction(
    async (tx) => {
      for (const row of rows) {
        const certificateId = row.certificateId || generateCertificateId();
        const exists = await tx.certificate.findUnique({
          where: { certificateId },
          select: { id: true },
        });

        if (exists) {
          skippedCount += 1;
          results.push({
            certificateId,
            holderName: row.holderName,
            status: "skipped",
            reason: "Duplicate Certificate ID already exists.",
          });
          continue;
        }

        const issueDate = new Date(row.issueDate);
        const expiresAt = row.expiresAt ? new Date(row.expiresAt) : null;
        const integrityHash = computeIntegrityHash({
          certificateId,
          holderName: row.holderName,
          programTitle: row.programTitle,
          issuerName: row.issuerName,
          issueDate,
          expiresAt,
        });

        const created = await tx.certificate.create({
          data: {
            certificateId,
            holderName: row.holderName,
            programTitle: row.programTitle,
            issuerName: row.issuerName,
            credentialType: row.credentialType,
            description: row.description ?? null,
            issueDate,
            expiresAt,
            status: CertificateStatus.VALID,
            integrityHash,
            issuedById: actorId,
          },
        });

        await tx.auditLog.create({
          data: {
            action: "CERTIFICATE_ISSUED",
            entityType: "Certificate",
            entityId: created.id,
            certificateId: created.id,
            actorId,
            summary: `Bulk imported certificate ${created.certificateId} for ${created.holderName}`,
            metadata: { source: "csv_import" },
          },
        });

        importedCount += 1;
        results.push({
          certificateId: created.certificateId,
          holderName: created.holderName,
          status: "imported",
        });
      }

      await tx.auditLog.create({
        data: {
          action: "BULK_IMPORT_COMPLETED",
          entityType: "ImportBatch",
          entityId: `batch-${Date.now()}`,
          actorId,
          summary: `CSV bulk import finished: ${importedCount} imported, ${skippedCount} skipped`,
          metadata: { importedCount, skippedCount, totalRows: rows.length },
        },
      });
    },
    { maxWait: 10_000, timeout: 30_000 }
  );

  return { importedCount, skippedCount, results };
}

export async function getDashboardStats() {
  const now = new Date();
  const [total, revoked, expired, verifications, recentIssued, recentVerifications] =
    await Promise.all([
      prisma.certificate.count(),
      prisma.certificate.count({ where: { status: CertificateStatus.REVOKED } }),
      prisma.certificate.count({
        where: {
          status: CertificateStatus.VALID,
          expiresAt: { lt: now },
        },
      }),
      prisma.verificationLog.count(),
      prisma.certificate.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          certificateId: true,
          holderName: true,
          programTitle: true,
          status: true,
          issueDate: true,
          expiresAt: true,
        },
      }),
      prisma.verificationLog.findMany({
        take: 6,
        orderBy: { verifiedAt: "desc" },
        select: {
          id: true,
          result: true,
          source: true,
          verifiedAt: true,
          certificate: {
            select: {
              certificateId: true,
              holderName: true,
            },
          },
        },
      }),
    ]);

  const valid = Math.max(0, total - revoked - expired);

  return {
    counts: {
      total,
      valid,
      revoked,
      expired,
      verifications,
    },
    recentIssued,
    recentVerifications,
  };
}

export async function listCertificates(params: {
  search?: string;
  status?: string;
  program?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize || 12));
  const now = new Date();

  const andConditions: Prisma.CertificateWhereInput[] = [];

  if (params.search && params.search.trim()) {
    const q = params.search.trim();
    andConditions.push({
      OR: [
        { certificateId: { contains: q, mode: "insensitive" } },
        { holderName: { contains: q, mode: "insensitive" } },
        { programTitle: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  if (params.program && params.program.trim()) {
    andConditions.push({
      programTitle: { equals: params.program.trim(), mode: "insensitive" },
    });
  }

  if (params.status === "REVOKED") {
    andConditions.push({ status: CertificateStatus.REVOKED });
  } else if (params.status === "EXPIRED") {
    andConditions.push({
      status: CertificateStatus.VALID,
      expiresAt: { lt: now },
    });
  } else if (params.status === "VALID") {
    andConditions.push({
      status: CertificateStatus.VALID,
      OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
    });
  }

  const where: Prisma.CertificateWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const [items, total, programsRaw] = await Promise.all([
    prisma.certificate.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        certificateId: true,
        holderName: true,
        programTitle: true,
        issuerName: true,
        credentialType: true,
        status: true,
        issueDate: true,
        expiresAt: true,
        createdAt: true,
        _count: {
          select: { verifications: true },
        },
      },
    }),
    prisma.certificate.count({ where }),
    prisma.certificate.findMany({
      distinct: ["programTitle"],
      select: { programTitle: true },
      orderBy: { programTitle: "asc" },
    }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    programs: programsRaw.map((p) => p.programTitle),
  };
}
