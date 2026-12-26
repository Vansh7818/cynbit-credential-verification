import { PrismaClient, Role, CertificateStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { computeIntegrityHash } from "../src/lib/crypto";

const prisma = new PrismaClient();

async function main() {
  const isProduction = process.env.NODE_ENV === "production";
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@bitelevate.demo").toLowerCase();
  const issuerEmail = (process.env.SEED_ISSUER_EMAIL || "issuer@bitelevate.demo").toLowerCase();
  const rawAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  const rawIssuerPassword = process.env.SEED_ISSUER_PASSWORD;

  if (isProduction) {
    if (
      !rawAdminPassword ||
      rawAdminPassword.length < 12 ||
      rawAdminPassword === "ChangeMeAdmin123!"
    ) {
      throw new Error(
        "Refusing to seed in production without a strong non-default SEED_ADMIN_PASSWORD (min 12 chars)."
      );
    }
    if (
      !rawIssuerPassword ||
      rawIssuerPassword.length < 12 ||
      rawIssuerPassword === "ChangeMeIssuer123!"
    ) {
      throw new Error(
        "Refusing to seed in production without a strong non-default SEED_ISSUER_PASSWORD (min 12 chars)."
      );
    }
  }

  const adminPassword = rawAdminPassword || "ChangeMeAdmin123!";
  const issuerPassword = rawIssuerPassword || "ChangeMeIssuer123!";

  const [adminHash, issuerHash] = await Promise.all([
    bcrypt.hash(adminPassword, 12),
    bcrypt.hash(issuerPassword, 12),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Demo Administrator", role: Role.ADMIN },
    create: {
      name: "Demo Administrator",
      email: adminEmail,
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const issuer = await prisma.user.upsert({
    where: { email: issuerEmail },
    update: { name: "Demo Program Issuer", role: Role.ISSUER },
    create: {
      name: "Demo Program Issuer",
      email: issuerEmail,
      passwordHash: issuerHash,
      role: Role.ISSUER,
    },
  });

  // Fictional demonstration certificates ONLY — not real students or official Cynbit records
  const sampleRecords = [
    {
      certificateId: "BE-2026-A7K9M2P4",
      holderName: "Aarav Mehta (Demo)",
      programTitle: "Full Stack Engineering Lab — 60-Day Sprint",
      issuerName: "BitElevate (Demo Prototype)",
      credentialType: "Internship Completion",
      description: "Completed production-style Next.js, TypeScript, and PostgreSQL engineering milestones with daily PR reviews (fictional demo record).",
      issueDate: new Date("2026-10-15T00:00:00.000Z"),
      completionDate: new Date("2026-10-14T00:00:00.000Z"),
      expiresAt: new Date("2029-10-15T00:00:00.000Z"),
      status: CertificateStatus.VALID,
      revokedAt: null,
      revocationReason: null,
      internalNotes: "Fictional valid record seeded for public demo.",
      issuedById: admin.id,
      tamperHash: false,
    },
    {
      certificateId: "BE-2026-C3N8Q5R1",
      holderName: "Diya Nair (Demo)",
      programTitle: "AI Automation & Agents Track",
      issuerName: "BitElevate (Demo Prototype)",
      credentialType: "Internship Completion",
      description: "Built workflow automation prototypes and structured evaluation pipelines (fictional demo record).",
      issueDate: new Date("2026-11-01T00:00:00.000Z"),
      completionDate: new Date("2026-10-31T00:00:00.000Z"),
      expiresAt: null,
      status: CertificateStatus.VALID,
      revokedAt: null,
      revocationReason: null,
      internalNotes: "Fictional valid non-expiring record seeded for demo.",
      issuedById: issuer.id,
      tamperHash: false,
    },
    {
      certificateId: "BE-2025-X9V4T6W2",
      holderName: "Rohan Verma (Demo)",
      programTitle: "Cloud Architecture & DevOps Sprint",
      issuerName: "BitElevate (Demo Prototype)",
      credentialType: "Internship Completion",
      description: "Completed containerization, CI/CD, and observability exercises (fictional demo record).",
      issueDate: new Date("2025-06-10T00:00:00.000Z"),
      completionDate: new Date("2025-06-09T00:00:00.000Z"),
      expiresAt: new Date("2026-06-10T00:00:00.000Z"),
      status: CertificateStatus.VALID,
      revokedAt: null,
      revocationReason: null,
      internalNotes: "Fictional expired record seeded for expiry state testing.",
      issuedById: admin.id,
      tamperHash: false,
    },
    {
      certificateId: "BE-2026-R2D6F8H5",
      holderName: "Kabir Sharma (Demo)",
      programTitle: "Backend Systems & API Engineering Lab",
      issuerName: "BitElevate (Demo Prototype)",
      credentialType: "Internship Completion",
      description: "Seeded record demonstrating revoked credential verification flow (fictional demo record).",
      issueDate: new Date("2026-08-20T00:00:00.000Z"),
      completionDate: new Date("2026-08-19T00:00:00.000Z"),
      expiresAt: null,
      status: CertificateStatus.REVOKED,
      revokedAt: new Date("2026-09-02T10:30:00.000Z"),
      revocationReason: "Credential reissued under an updated cohort record (demo scenario).",
      internalNotes: "Fictional revoked record for QA demonstration.",
      issuedById: admin.id,
      tamperHash: false,
    },
    {
      certificateId: "BE-2026-Z5M1J7L3",
      holderName: "Ananya Iyer (Demo)",
      programTitle: "Frontend Architecture & Accessibility Lab",
      issuerName: "BitElevate (Demo Prototype)",
      credentialType: "Specialization Badge",
      description: "Intentionally altered hash record for demonstrating SHA-256 tamper detection (fictional demo record).",
      issueDate: new Date("2026-09-12T00:00:00.000Z"),
      completionDate: new Date("2026-09-11T00:00:00.000Z"),
      expiresAt: null,
      status: CertificateStatus.VALID,
      revokedAt: null,
      revocationReason: null,
      internalNotes: "Hash intentionally modified to test INTEGRITY_ERROR state.",
      issuedById: admin.id,
      tamperHash: true,
    },
  ];

  for (const record of sampleRecords) {
    const { tamperHash, ...data } = record;
    const computedHash = computeIntegrityHash({
      certificateId: data.certificateId,
      holderName: data.holderName,
      programTitle: data.programTitle,
      issuerName: data.issuerName,
      issueDate: data.issueDate,
      expiresAt: data.expiresAt,
    });

    const integrityHash = tamperHash
      ? `${computedHash.slice(0, -1)}${computedHash.endsWith("0") ? "1" : "0"}`
      : computedHash;

    const existing = await prisma.certificate.findUnique({
      where: { certificateId: data.certificateId },
    });

    if (!existing) {
      const created = await prisma.certificate.create({
        data: {
          ...data,
          integrityHash,
        },
      });

      await prisma.auditLog.create({
        data: {
          action: "CERTIFICATE_ISSUED",
          entityType: "Certificate",
          entityId: created.id,
          certificateId: created.id,
          actorId: data.issuedById,
          summary: `Issued demo certificate ${created.certificateId} for ${created.holderName}`,
          metadata: { source: "seed", status: created.status },
        },
      });

      if (created.status === CertificateStatus.REVOKED) {
        await prisma.auditLog.create({
          data: {
            action: "CERTIFICATE_REVOKED",
            entityType: "Certificate",
            entityId: created.id,
            certificateId: created.id,
            actorId: admin.id,
            summary: `Revoked demo certificate ${created.certificateId}`,
            metadata: { source: "seed", reason: created.revocationReason },
          },
        });
      }
    }
  }

  console.log("Seed complete.");
  console.log(`Demo Admin:  ${adminEmail}`);
  console.log(`Demo Issuer: ${issuerEmail}`);
  console.log("Sample Certificate IDs:");
  for (const rec of sampleRecords) {
    console.log(` - ${rec.certificateId} (${rec.tamperHash ? "INTEGRITY_ERROR" : rec.status})`);
  }
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
