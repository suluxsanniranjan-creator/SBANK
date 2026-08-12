import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { demoQuestions } from "./seed-questions";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  console.log("Seeding SBank...");

  const demoPasswordHash = await bcrypt.hash("sbankdemo123", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@sbank.app" },
    update: {},
    create: {
      email: "demo@sbank.app",
      name: "Demo Student",
      passwordHash: demoPasswordHash,
      role: "ADMIN",
    },
  });

  const sbankSource = await prisma.source.upsert({
    where: { id: "sbank-demo" },
    update: {},
    create: {
      id: "sbank-demo",
      name: "SBank",
      type: "SBANK",
      verificationStatus: "VERIFIED",
    },
  });

  const niceSource = await prisma.source.upsert({
    where: { id: "nice-official" },
    update: {},
    create: {
      id: "nice-official",
      name: "NICE",
      type: "NICE",
      url: "https://www.nice.org.uk",
      verificationStatus: "VERIFIED",
    },
  });

  // --- Systems ---------------------------------------------------------
  const systemDefs = [
    "Cardiovascular",
    "Respiratory",
    "Endocrine",
    "Infectious disease & immunity",
    "Nervous system",
  ];
  const systems: Record<string, string> = {};
  for (const name of systemDefs) {
    const s = await prisma.system.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
    systems[name] = s.id;
  }

  // --- Specialties & topics ---------------------------------------------
  const specialtyDefs: {
    name: string;
    system: string;
    topics: { name: string; description: string }[];
  }[] = [
    {
      name: "Cardiology",
      system: "Cardiovascular",
      topics: [
        { name: "Heart Failure", description: "Diagnosis and management of acute and chronic heart failure." },
        { name: "Acute Coronary Syndrome", description: "STEMI, NSTEMI and unstable angina." },
        { name: "Arrhythmias", description: "Atrial fibrillation and other rhythm disturbances." },
        { name: "Valvular & Infective Heart Disease", description: "Hypertension and infective endocarditis." },
      ],
    },
    {
      name: "Respiratory",
      system: "Respiratory",
      topics: [
        { name: "Asthma", description: "Acute and chronic asthma management." },
        { name: "COPD", description: "Chronic obstructive pulmonary disease exacerbations." },
        { name: "Pneumonia", description: "Community-acquired pneumonia assessment and treatment." },
        { name: "Pulmonary Embolism & Pneumothorax", description: "Acute breathlessness and chest pain." },
      ],
    },
    {
      name: "Endocrinology",
      system: "Endocrine",
      topics: [
        { name: "Diabetes Mellitus", description: "Type 2 diabetes and diabetic emergencies." },
        { name: "Thyroid Disease", description: "Hypothyroidism and hyperthyroidism." },
        { name: "Adrenal Disease", description: "Addison's disease and adrenal crisis." },
        { name: "Electrolyte Disturbance", description: "Hyperkalaemia and related endocrine electrolyte issues." },
      ],
    },
    {
      name: "Infectious Diseases",
      system: "Infectious disease & immunity",
      topics: [
        { name: "Sepsis", description: "Recognition and management of sepsis." },
        { name: "Skin & Soft Tissue Infection", description: "Cellulitis and related infections." },
        { name: "Urinary Tract Infection", description: "UTI including in pregnancy." },
        { name: "CNS Infection", description: "Meningitis and related infections." },
      ],
    },
    {
      name: "Neurology",
      system: "Nervous system",
      topics: [
        { name: "Stroke", description: "Acute ischaemic stroke assessment and thrombolysis." },
        { name: "Epilepsy", description: "Seizures and status epilepticus." },
        { name: "Movement Disorders", description: "Parkinson's disease." },
        { name: "Headache", description: "Migraine and other primary headaches." },
      ],
    },
  ];

  const specialtyIds: Record<string, string> = {};
  const topicIds: Record<string, string> = {};

  for (const def of specialtyDefs) {
    const specialty = await prisma.specialty.upsert({
      where: { slug: slugify(def.name) },
      update: {},
      create: {
        name: def.name,
        slug: slugify(def.name),
        description: `${def.name} questions, notes and guidance.`,
      },
    });
    specialtyIds[def.name] = specialty.id;

    for (const topic of def.topics) {
      const t = await prisma.topic.upsert({
        where: { slug: slugify(`${def.name}-${topic.name}`) },
        update: {},
        create: {
          name: topic.name,
          slug: slugify(`${def.name}-${topic.name}`),
          description: topic.description,
          specialtyId: specialty.id,
          systemId: systems[def.system],
        },
      });
      topicIds[topic.name] = t.id;
    }
  }

  // --- MLA content map (2026 version) -----------------------------------
  const mlaDomain = await prisma.mLADomain.upsert({
    where: { code_version: { code: "presentations", version: "2026" } },
    update: {},
    create: {
      name: "Presentations",
      code: "presentations",
      version: "2026",
      description:
        "Clinical presentations from the GMC Medical Licensing Assessment content map, effective for assessments from September 2026.",
    },
  });

  const mlaContentDefs = [
    { code: "MLA-CARD-01", title: "Acute coronary syndrome", specialty: "Cardiology" },
    { code: "MLA-CARD-02", title: "Heart failure", specialty: "Cardiology" },
    { code: "MLA-RESP-01", title: "Asthma", specialty: "Respiratory" },
    { code: "MLA-RESP-02", title: "Pneumonia", specialty: "Respiratory" },
    { code: "MLA-ENDO-01", title: "Diabetes mellitus (type 2)", specialty: "Endocrinology" },
    { code: "MLA-ENDO-02", title: "Adrenal insufficiency", specialty: "Endocrinology" },
    { code: "MLA-ID-01", title: "Sepsis", specialty: "Infectious Diseases" },
    { code: "MLA-ID-02", title: "Meningitis", specialty: "Infectious Diseases" },
    { code: "MLA-NEURO-01", title: "Stroke", specialty: "Neurology" },
    { code: "MLA-NEURO-02", title: "Epilepsy", specialty: "Neurology" },
  ];
  const mlaContentIds: Record<string, string> = {};
  for (const def of mlaContentDefs) {
    const c = await prisma.mLAContent.upsert({
      where: { code_version: { code: def.code, version: "2026" } },
      update: {},
      create: {
        domainId: mlaDomain.id,
        specialtyId: specialtyIds[def.specialty],
        code: def.code,
        title: def.title,
        category: "PRESENTATION",
        version: "2026",
      },
    });
    mlaContentIds[def.title] = c.id;
  }

  // --- Guidelines ---------------------------------------------------------
  const guidelineDefs = [
    {
      referenceCode: "NG106",
      title: "Chronic heart failure in adults: diagnosis and management",
      specialty: "Cardiology",
      topic: "Heart Failure",
      summary:
        "Original SBank summary: covers diagnostic pathways (NT-proBNP, echocardiography) and staged pharmacological management of chronic heart failure with reduced ejection fraction.",
      keyPoints: [
        "NT-proBNP is used to guide referral for echocardiography.",
        "First-line therapy combines an ACE inhibitor and a beta-blocker, titrated as tolerated.",
        "Specialist input is recommended for add-on therapies such as mineralocorticoid receptor antagonists.",
      ],
    },
    {
      referenceCode: "NG115",
      title: "Non-ST-segment elevation acute coronary syndromes",
      specialty: "Cardiology",
      topic: "Acute Coronary Syndrome",
      summary:
        "Original SBank summary: outlines risk stratification and timing of coronary angiography for NSTEMI and unstable angina.",
      keyPoints: [
        "Use a formal risk scoring system to guide timing of angiography.",
        "Give dual antiplatelet therapy unless contraindicated.",
      ],
    },
    {
      referenceCode: "NG80",
      title: "Asthma: diagnosis, monitoring and chronic asthma management",
      specialty: "Respiratory",
      topic: "Asthma",
      summary:
        "Original SBank summary: describes the stepwise pharmacological approach to chronic asthma control and objective tests to support diagnosis.",
      keyPoints: [
        "Objective testing (spirometry, FeNO) supports diagnosis in adults.",
        "Inhaled corticosteroids are the mainstay of long-term control.",
      ],
    },
    {
      referenceCode: "NG28",
      title: "Type 2 diabetes in adults: management",
      specialty: "Endocrinology",
      topic: "Diabetes Mellitus",
      summary:
        "Original SBank summary: covers first-line metformin therapy and individualised HbA1c targets in type 2 diabetes.",
      keyPoints: [
        "Metformin remains first-line unless contraindicated or not tolerated.",
        "HbA1c targets should be individualised to the patient.",
      ],
    },
    {
      referenceCode: "NG51",
      title: "Sepsis: recognition, diagnosis and early management",
      specialty: "Infectious Diseases",
      topic: "Sepsis",
      summary:
        "Original SBank summary: describes red-flag criteria for sepsis and the importance of early bundle-of-care management.",
      keyPoints: [
        "Use a structured risk stratification tool to identify high-risk patients.",
        "Early antibiotics, fluids and senior review reduce mortality.",
      ],
    },
    {
      referenceCode: "NG128",
      title: "Stroke and transient ischaemic attack in over 16s: diagnosis and initial management",
      specialty: "Neurology",
      topic: "Stroke",
      summary:
        "Original SBank summary: covers time-critical assessment and thrombolysis eligibility for acute ischaemic stroke.",
      keyPoints: [
        "Thrombolysis is generally considered within 4.5 hours of symptom onset.",
        "Urgent non-contrast CT head is required to exclude haemorrhage before thrombolysis.",
      ],
    },
  ];

  const guidelineIds: Record<string, string> = {};
  for (const g of guidelineDefs) {
    const guideline = await prisma.guideline.upsert({
      where: { id: `seed-${slugify(g.referenceCode)}` },
      update: {},
      create: {
        id: `seed-${slugify(g.referenceCode)}`,
        title: g.title,
        referenceCode: g.referenceCode,
        url: `https://www.nice.org.uk/guidance/${g.referenceCode.toLowerCase()}`,
        summary: g.summary,
        keyPoints: g.keyPoints,
        specialtyId: specialtyIds[g.specialty],
        topicId: topicIds[g.topic],
        sourceId: niceSource.id,
        status: "CURRENT",
        lastChecked: new Date(),
      },
    });
    guidelineIds[g.referenceCode] = guideline.id;
  }

  // --- Demo questions -------------------------------------------------
  for (const q of demoQuestions) {
    const topicId = topicIds[q.topic];
    if (!topicId) throw new Error(`Unknown topic ${q.topic}`);
    const topic = await prisma.topic.findUniqueOrThrow({ where: { id: topicId } });

    const existing = await prisma.question.findFirst({ where: { stem: q.stem } });
    if (existing) continue;

    const labels = ["A", "B", "C", "D", "E"];
    const created = await prisma.question.create({
      data: {
        stem: q.stem,
        vignette: q.vignette,
        leadIn: q.leadIn,
        explanation: q.explanation,
        learningPoints: q.learningPoints,
        references: q.references ?? [],
        difficulty: q.difficulty,
        status: "PUBLISHED",
        isDemo: true,
        niceReference: q.niceReference,
        specialtyId: topic.specialtyId,
        systemId: topic.systemId,
        topicId: topic.id,
        sourceId: sbankSource.id,
        createdById: demoUser.id,
        options: {
          create: q.options.map((o, i) => ({
            label: labels[i],
            text: o.text,
            isCorrect: Boolean(o.correct),
            explanation: o.explanation,
            sortOrder: i,
          })),
        },
        tags: q.tags
          ? {
              create: await Promise.all(
                q.tags.map(async (name) => {
                  const tag = await prisma.tag.upsert({
                    where: { slug: slugify(name) },
                    update: {},
                    create: { name, slug: slugify(name) },
                  });
                  return { tagId: tag.id };
                })
              ),
            }
          : undefined,
      },
    });

    if (q.niceReference && guidelineIds[q.niceReference]) {
      await prisma.questionGuidelineLink.upsert({
        where: {
          questionId_guidelineId: {
            questionId: created.id,
            guidelineId: guidelineIds[q.niceReference],
          },
        },
        update: {},
        create: { questionId: created.id, guidelineId: guidelineIds[q.niceReference] },
      });
    }
  }

  // Link one question per relevant topic to MLA content for demo coverage.
  const mlaLinkPlan: { topic: string; mla: string }[] = [
    { topic: "Acute Coronary Syndrome", mla: "Acute coronary syndrome" },
    { topic: "Heart Failure", mla: "Heart failure" },
    { topic: "Asthma", mla: "Asthma" },
    { topic: "Pneumonia", mla: "Pneumonia" },
    { topic: "Diabetes Mellitus", mla: "Diabetes mellitus (type 2)" },
    { topic: "Adrenal Disease", mla: "Adrenal insufficiency" },
    { topic: "Sepsis", mla: "Sepsis" },
    { topic: "CNS Infection", mla: "Meningitis" },
    { topic: "Stroke", mla: "Stroke" },
    { topic: "Epilepsy", mla: "Epilepsy" },
  ];
  for (const link of mlaLinkPlan) {
    const topicId = topicIds[link.topic];
    const mlaId = mlaContentIds[link.mla];
    if (!topicId || !mlaId) continue;
    const q = await prisma.question.findFirst({ where: { topicId } });
    if (q) {
      await prisma.questionMLAMapping.upsert({
        where: { questionId_mlaContentId: { questionId: q.id, mlaContentId: mlaId } },
        update: {},
        create: { questionId: q.id, mlaContentId: mlaId },
      });
    }
  }

  // --- Demo notes -------------------------------------------------------
  const heartFailureNote = `# Heart Failure

## Definition
A clinical syndrome caused by structural or functional impairment of ventricular filling or ejection.

## Causes
- Ischaemic heart disease
- Hypertension
- Valvular heart disease
- Cardiomyopathy

## Clinical presentation
- Breathlessness (exertional, orthopnoea, PND)
- Peripheral oedema
- Fatigue
- Raised JVP, bibasal crackles, S3 gallop

## Investigations
- NT-proBNP as first-line if diagnosis uncertain
- Echocardiography to confirm and classify (HFrEF vs HFpEF)
- ECG and chest X-ray

## Management

### Acute management
- Sit the patient up, give oxygen if hypoxic
- IV loop diuretic (e.g. furosemide)
- Treat the underlying precipitant

### Chronic management
- ACE inhibitor + beta-blocker first-line for HFrEF
- Add mineralocorticoid receptor antagonist if symptoms persist
- Consider SGLT2 inhibitor as add-on therapy

## Red flags
- Signs of cardiogenic shock
- Severe hypoxia unresponsive to oxygen

## Exam pearls
> Raised NT-proBNP does not confirm heart failure — always correlate with echocardiography.

## Common SBA traps
- Confusing HFrEF and HFpEF management
- Forgetting to exclude other causes of breathlessness first

## NICE guidance
NG106 — Chronic heart failure in adults: diagnosis and management.
`;

  const sepsisNote = `# Sepsis

## Definition
Life-threatening organ dysfunction caused by a dysregulated host response to infection.

## Causes
- Bacterial infection (most common): urinary, respiratory, abdominal, skin/soft tissue
- Can also follow viral or fungal infection

## Clinical presentation
- Fever or hypothermia
- Tachycardia, tachypnoea
- Confusion or reduced GCS
- Hypotension in septic shock

## Investigations
- Blood cultures before antibiotics where possible
- Lactate, FBC, U&E, CRP
- Source identification (urine, CXR, imaging as indicated)

## Management

### Acute management
- Sepsis Six: oxygen, cultures, IV antibiotics, IV fluids, lactate, urine output
- Senior review within the first hour for high-risk patients

### Chronic management
- Not typically applicable — focus on source control and rehabilitation post-recovery

## Red flags
- Lactate > 4 mmol/L
- Systolic BP < 90 mmHg despite fluids

## Exam pearls
> Antibiotics should be given within one hour of recognising sepsis — don't wait for culture results.

## Common SBA traps
- Delaying antibiotics to await imaging
- Missing sepsis in atypical presentations (e.g. elderly patients without fever)

## NICE guidance
NG51 — Sepsis: recognition, diagnosis and early management.
`;

  const notesDefs = [
    {
      title: "Heart Failure",
      content: heartFailureNote,
      specialty: "Cardiology",
      topic: "Heart Failure",
      tags: ["cardiology", "heart-failure"],
    },
    {
      title: "Sepsis",
      content: sepsisNote,
      specialty: "Infectious Diseases",
      topic: "Sepsis",
      tags: ["infectious-disease", "sepsis", "emergency"],
    },
  ];

  for (const n of notesDefs) {
    const existing = await prisma.note.findFirst({
      where: { userId: demoUser.id, title: n.title },
    });
    if (existing) continue;

    const tags = await Promise.all(
      n.tags.map(async (name) => {
        const tag = await prisma.tag.upsert({
          where: { slug: slugify(name) },
          update: {},
          create: { name, slug: slugify(name) },
        });
        return tag;
      })
    );

    const note = await prisma.note.create({
      data: {
        userId: demoUser.id,
        title: n.title,
        content: n.content,
        specialtyId: specialtyIds[n.specialty],
        topicId: topicIds[n.topic],
        tags: { create: tags.map((t) => ({ tagId: t.id })) },
      },
    });

    const linkedQuestion = await prisma.question.findFirst({
      where: { topicId: topicIds[n.topic] },
    });
    if (linkedQuestion) {
      await prisma.noteQuestionLink.create({
        data: { noteId: note.id, questionId: linkedQuestion.id },
      });
    }
  }

  console.log("Seed complete.");
  console.log("Demo login: demo@sbank.app / sbankdemo123 (admin role)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
