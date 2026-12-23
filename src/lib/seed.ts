/**
 * SAMPLE DATA ONLY. Everything here is placeholder content for demonstration:
 * it is not real FMC Keffi guidance, staff, statistics or regulator notices.
 * Replace via the admin console before launch. Sample enquiries are excluded from public statistics.
 */
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import type { Doc } from "./db";

const iso = (daysAgo: number, h = 9) => {
  const d = new Date(); d.setDate(d.getDate() - daysAgo); d.setHours(h, 0, 0, 0); return d.toISOString();
};
const mk = (o: Record<string, unknown>, daysAgo = 30): Doc =>
  ({ _id: randomUUID(), createdAt: iso(daysAgo), updatedAt: iso(daysAgo), ...o }) as Doc;

export function buildSeed(): Record<string, Doc[]> {
  const pw = bcrypt.hashSync(process.env.SEED_PASSWORD || "ChangeMe!2026", 10);
  const U = (name: string, email: string, roles: string[], extra: Record<string, unknown> = {}) =>
    mk({ name, email, passwordHash: pw, roles, status: "active", emailVerified: true, verificationStatus: "unverified", ...extra }, 90);

  const users = [
    U("Super Admin (sample)", "superadmin@diu.example", ["superadmin"], { team: false }),
    U("DIU Administrator (sample)", "admin@diu.example", ["admin"], { team: true, title: "Head, Drug Information Unit", designation: "Pharmacist", institution: "FMC Keffi", verificationStatus: "verified" }),
    U("Enquiry Coordinator (sample)", "coordinator@diu.example", ["coordinator"], { team: true, title: "Enquiry Coordinator", designation: "Pharmacist", institution: "FMC Keffi", verificationStatus: "verified" }),
    U("Research Pharmacist (sample)", "pharmacist@diu.example", ["pharmacist"], { team: true, title: "Drug Information Pharmacist", designation: "Pharmacist", institution: "FMC Keffi", verificationStatus: "verified" }),
    U("Reviewing Pharmacist (sample)", "reviewer@diu.example", ["reviewer"], { team: true, title: "Clinical Reviewer", designation: "Pharmacist", institution: "FMC Keffi", verificationStatus: "verified" }),
    U("Editor (sample)", "editor@diu.example", ["editor"], { team: true, title: "Editor, DIU Publications", designation: "Pharmacist", institution: "FMC Keffi", verificationStatus: "verified" }),
    U("Moderator (sample)", "moderator@diu.example", ["moderator"], { team: false }),
    U("Sample Pharmacist", "pharmacist.user@diu.example", ["user"], { designation: "Pharmacist", institution: "Sample Hospital", verificationStatus: "verified" }),
    U("Sample Member of Public", "public@diu.example", ["user"], { designation: "General public" }),
  ];
  const by = (e: string) => users.find((u) => u.email === e)!;
  const authorName = by("pharmacist@diu.example").name;
  const reviewerName = by("reviewer@diu.example").name;

  const ref = (a: string, t: string, y?: number) => ({ authors: a, title: t, source: "Replace with verified citation", year: y ?? 2024 });

  const drugs = [
    {
      slug: "paracetamol", genericName: "Paracetamol", brandNames: ["Panadol", "Calpol"], drugClass: "Analgesic / antipyretic",
      dosageForms: ["Tablet", "Syrup", "IV infusion", "Suppository"], routes: ["Oral", "Rectal", "Intravenous"],
      overview: "A widely used analgesic and antipyretic for mild-to-moderate pain and fever, with a favourable safety profile at recommended doses.",
      indications: ["Mild to moderate pain", "Fever", "Adjunct for post-operative analgesia"],
      dose: "Adults: 500 mg to 1 g every 4 to 6 hours as needed, maximum 4 g in 24 hours (lower in low body weight, malnutrition, chronic alcohol use or hepatic impairment). Children: 10 to 15 mg/kg per dose, no more than 4 doses in 24 hours.",
      contraindications: ["Severe hepatic impairment", "Known hypersensitivity"],
      warnings: ["Hepatotoxicity in overdose; check combination products for duplicate paracetamol", "Caution in malnutrition, dehydration and chronic alcohol use"],
      adverseEffects: ["Rare at therapeutic doses", "Rash", "Hepatotoxicity in overdose"],
      interactions: ["Warfarin: INR may rise with regular prolonged use", "Alcohol: increased hepatotoxicity risk"],
      pregnancy: "Generally regarded as the analgesic/antipyretic of choice in pregnancy; use the lowest effective dose for the shortest time.",
      monitoring: ["Liver function with prolonged or high-dose use"], counselling: ["Never exceed the daily maximum", "Check labels of cold and flu products"], storage: "Store below 25 °C, protect from moisture.",
    },
    {
      slug: "amoxicillin", genericName: "Amoxicillin", brandNames: ["Amoxil"], drugClass: "Beta-lactam antibiotic (penicillin)",
      dosageForms: ["Capsule", "Suspension", "Injection"], routes: ["Oral", "Intravenous"],
      overview: "Broad-spectrum penicillin used for susceptible bacterial infections, ideally guided by local antibiogram and culture results.",
      indications: ["Respiratory tract infections", "Urinary tract infections", "Otitis media", "Dental infections"],
      dose: "Adults: 250 to 500 mg every 8 hours; higher doses may be used for severe infections. Child doses are weight-based; follow current national guidelines.",
      contraindications: ["Penicillin allergy"], warnings: ["Hypersensitivity reactions", "Adjust dose in renal impairment", "Rash is common in infectious mononucleosis"],
      adverseEffects: ["Diarrhoea, nausea", "Rash", "Hypersensitivity reactions"], interactions: ["Allopurinol: higher rash incidence", "Methotrexate: reduced clearance"],
      pregnancy: "Commonly used in pregnancy when indicated.", monitoring: ["Signs of hypersensitivity", "Renal function when impaired"], counselling: ["Complete the prescribed course", "Report rash or swelling urgently"], storage: "Reconstituted suspension: refrigerate and discard after the period on the label.",
    },
    {
      slug: "ceftriaxone", genericName: "Ceftriaxone", brandNames: ["Rocephin"], drugClass: "Third-generation cephalosporin",
      dosageForms: ["IV injection", "IM injection"], routes: ["Intravenous", "Intramuscular"],
      overview: "Broad-spectrum cephalosporin for serious infections; long half-life allows once-daily dosing.",
      indications: ["Meningitis", "Sepsis", "Gonorrhoea", "Complicated urinary tract infection"],
      dose: "Adults: 1 to 2 g once daily IV or IM; up to 4 g daily in severe infections per local protocol.",
      contraindications: ["Cephalosporin hypersensitivity", "Neonates receiving calcium-containing IV solutions"],
      warnings: ["Do not mix with calcium-containing solutions", "Biliary sludging with prolonged high doses"],
      adverseEffects: ["Diarrhoea", "Injection-site reactions", "Raised liver enzymes"], interactions: ["Calcium-containing IV products: precipitation risk"],
      pregnancy: "Used in pregnancy when benefit outweighs risk.", monitoring: ["Renal and hepatic function in prolonged courses"], counselling: ["Report severe diarrhoea or rash"], storage: "Store powder below 25 °C, protect from light.",
    },
    {
      slug: "metformin", genericName: "Metformin", brandNames: ["Glucophage"], drugClass: "Biguanide antidiabetic",
      dosageForms: ["Tablet", "Extended-release tablet"], routes: ["Oral"],
      overview: "First-line oral therapy for type 2 diabetes in most patients; lowers hepatic glucose output and improves insulin sensitivity.",
      indications: ["Type 2 diabetes mellitus"],
      dose: "Start 500 mg once or twice daily with meals and titrate; usual maximum is 2 to 3 g daily in divided doses depending on formulation.",
      contraindications: ["Severe renal impairment (eGFR below 30)", "Acute conditions risking lactic acidosis"],
      warnings: ["Lactic acidosis (rare)", "Withhold around iodinated contrast in at-risk patients", "Long-term use can lower vitamin B12"],
      adverseEffects: ["Gastrointestinal upset", "Metallic taste", "Vitamin B12 deficiency"], interactions: ["Iodinated contrast", "Alcohol excess"],
      pregnancy: "Specialist-guided decision; insulin is often preferred.", monitoring: ["eGFR at least annually", "HbA1c", "Vitamin B12 periodically"], counselling: ["Take with food", "Seek help for persistent vomiting or breathlessness"], storage: "Store below 30 °C.",
    },
    {
      slug: "artemether-lumefantrine", genericName: "Artemether-lumefantrine", brandNames: ["Coartem", "Lonart"], drugClass: "Artemisinin-based combination therapy",
      dosageForms: ["Tablet (20/120 mg)", "Dispersible tablet"], routes: ["Oral"],
      overview: "First-line treatment for uncomplicated Plasmodium falciparum malaria in Nigeria's national guidelines.",
      indications: ["Uncomplicated falciparum malaria"],
      dose: "Six-dose, three-day course (0, 8, 24, 36, 48 and 60 hours). Dose per administration is by weight band; adults 35 kg and above take 4 tablets per dose. Take with fatty food or milk.",
      contraindications: ["Hypersensitivity", "Severe malaria (use injectable therapy first)"],
      warnings: ["QT prolongation: caution with other QT-prolonging drugs", "Reduced absorption without fat"],
      adverseEffects: ["Headache", "Dizziness", "Nausea", "Palpitations"], interactions: ["Strong CYP3A4 inducers reduce levels", "QT-prolonging drugs"],
      pregnancy: "Follow current national malaria treatment guidelines for each trimester.", monitoring: ["Clinical response by day 3", "Vomiting within 30 minutes: repeat dose"], counselling: ["Complete all six doses", "Take with food or milk"], storage: "Store below 30 °C.",
    },
    {
      slug: "amlodipine", genericName: "Amlodipine", brandNames: ["Norvasc"], drugClass: "Calcium channel blocker (dihydropyridine)",
      dosageForms: ["Tablet"], routes: ["Oral"],
      overview: "Long-acting calcium channel blocker for hypertension and angina.",
      indications: ["Hypertension", "Chronic stable angina"],
      dose: "Usually 5 mg once daily, may increase to 10 mg. Start at 2.5 mg in frail patients or hepatic impairment.",
      contraindications: ["Severe hypotension", "Cardiogenic shock", "Hypersensitivity"],
      warnings: ["Peripheral oedema is dose-related", "Gingival hyperplasia (rare)"],
      adverseEffects: ["Ankle swelling", "Flushing", "Headache", "Dizziness"], interactions: ["Simvastatin: limit simvastatin dose", "Strong CYP3A4 inhibitors"],
      pregnancy: "Limited data; use only if benefit outweighs risk.", monitoring: ["Blood pressure", "Oedema"], counselling: ["Report marked swelling or dizziness"], storage: "Store below 30 °C.",
    },
  ].map((d) => mk({ ...d, verificationStatus: "pending-review", reviewedBy: reviewerName, lastReviewed: iso(60).slice(0, 10), references: [ref("Sample reference", `${d.genericName} monograph (replace)`)], isSample: true }, 60));

  const lorem = (t: string) => `## Overview\n\n${t}\n\n## Key points\n\n- This is **sample content** for demonstration. Edit or replace it in the admin console.\n- Every clinical publication shows its author, reviewer, sources and last-reviewed date.\n- Content is educational and does not replace clinician judgement.\n\n## What to do\n\nDiscuss specific patient questions with a pharmacist or prescriber, or submit a structured enquiry to the DIU.\n`;
  const P = (i: number, o: Record<string, unknown>) =>
    mk({
      status: "published", author: authorName, reviewer: reviewerName, authorId: by("pharmacist@diu.example")._id, version: 1,
      coverTheme: i % 6, views: 0, tags: [], isSample: true, publishedAt: iso(i * 6 + 2), lastReviewed: iso(i * 6 + 2).slice(0, 10),
      references: [ref("Sample reference", "Replace with verified source")], history: [{ at: iso(i * 6 + 2), action: "published", by: authorName }], ...o,
    }, i * 6 + 2);
  const publications = [
    P(0, { slug: "paracetamol-safe-dose-limits", type: "article", title: "Paracetamol: dose limits and hidden duplicates", category: "Medication safety", tags: ["paracetamol", "overdose", "counselling"], summary: "Most paracetamol harm comes from unnoticed duplication across cold, flu and pain products. Here is how to spot it.", body: lorem("Paracetamol is safe at recommended doses, but combination products can quietly push total intake above the daily limit.") }),
    P(1, { slug: "antimicrobial-stewardship-ward-basics", type: "article", title: "Antimicrobial stewardship basics for ward teams", category: "Antimicrobials", tags: ["stewardship", "antibiotics"], summary: "Start smart, then focus: five habits that protect the antibiotics we depend on.", body: lorem("Stewardship is a team activity. Document indication, dose, route and a review date every time an antimicrobial is started.") }),
    P(2, { slug: "sample-bulletin-strength-labelling", type: "bulletin", title: "Sample safety bulletin: verify strength labelling on injectables", category: "Medication safety", tags: ["labelling", "injectables"], summary: "Illustrative bulletin layout showing issuing source, affected product, action required and update history.", body: lorem("This sample bulletin demonstrates the required structure for real notices."), bulletinId: "DSB-SAMPLE-001", issuingSource: "Sample (replace with official regulator or DIU notice)", affectedProduct: "Sample injectable product", severity: "moderate", actionRequired: "Check strength on the label against the prescription before preparing.", issueDate: iso(8).slice(0, 10), bulletinStatus: "active", geography: "Nigeria", sourceUrl: "" }),
    P(3, { slug: "sample-bulletin-look-alike-names", type: "bulletin", title: "Sample medication-error alert: look-alike, sound-alike names", category: "Pharmacovigilance", tags: ["LASA", "medication error"], summary: "Illustrative alert on look-alike sound-alike pairs and practical safeguards such as tall-man lettering.", body: lorem("Separate storage, tall-man lettering and independent double checks reduce selection errors."), bulletinId: "DSB-SAMPLE-002", issuingSource: "Sample (replace with official notice)", affectedProduct: "Various LASA pairs", severity: "high", actionRequired: "Read back the name, strength and form at selection and at administration.", issueDate: iso(20).slice(0, 10), bulletinStatus: "active", geography: "Nigeria", sourceUrl: "" }),
    P(4, { slug: "diu-newsletter-vol-1-issue-1", type: "newsletter", title: "DIU Newsletter, Vol. 1 Issue 1 (sample)", category: "Practice & education", tags: ["newsletter"], summary: "A sample first edition: a welcome from the unit, a bulletin round-up and a featured enquiry (de-identified).", body: lorem("Welcome to the first edition. This page is the web version; a downloadable PDF can be attached by the editor."), edition: "Vol. 1, Issue 1" }),
    P(5, { slug: "five-checks-before-giving-a-medicine", type: "infographic", title: "Five checks before giving a medicine", category: "Medication safety", tags: ["administration", "safety"], summary: "A quick visual checklist for safe medicine administration.", body: "", altText: "Five-step checklist: right patient, right drug, right dose, right route, right time.", steps: ["Right patient", "Right drug", "Right dose", "Right route", "Right time"] }),
    P(6, { slug: "reading-a-drug-interaction-table", type: "video", title: "Reading a drug interaction table", category: "Practice & education", tags: ["interactions", "video"], summary: "A short walkthrough on grading and acting on interaction severity.", body: lorem("Video placeholder: add a video URL and captions/transcript in the admin console."), videoUrl: "", duration: "6:30", transcript: "Transcript to be added." }),
    P(7, { slug: "adr-reporting-guide", type: "resource", title: "Adverse drug reaction reporting guide (sample)", category: "Pharmacovigilance", tags: ["ADR", "reporting"], summary: "What to report, who to report to and what to include.", body: lorem("Report suspected adverse reactions through hospital pharmacovigilance structures and the national regulator's channels."), fileUrl: "", fileType: "PDF", accessClass: "public" }),
    P(8, { slug: "medicines-in-pregnancy-finding-reliable-information", type: "article", title: "Medicines in pregnancy: finding reliable information", category: "Pregnancy & lactation", tags: ["pregnancy", "lactation"], summary: "Why 'avoid all medicines' is not always the safest advice, and where to look for evidence.", body: lorem("Untreated illness can harm both mother and baby. Evaluate the risk of the medicine against the risk of the condition.") }),
  ];

  const faq = (q: string, a: string, topic: string) => mk({ question: q, answer: a, topic, reviewer: reviewerName, reviewDate: iso(30).slice(0, 10), published: true }, 30);
  const faqs = [
    faq("Is the DIU an emergency service?", "No. For emergencies, overdose or serious reactions, go to the hospital Accident & Emergency unit or contact the clinical team on duty.", "Using the service"),
    faq("Who can submit an enquiry?", "Healthcare professionals, students, patients, caregivers and members of the public can submit enquiries. Responses to patients are educational and advise on appropriate next steps.", "Using the service"),
    faq("How do I track my enquiry?", "Use the reference number from your confirmation with the email you used, or sign in to see your enquiry history.", "Using the service"),
    faq("How long will a response take?", "It depends on urgency, staffing and complexity. Urgency labels help triage but are not response-time promises. See the current service hours on the Contact page.", "Using the service"),
    faq("Will my enquiry be public?", "No. Responses are private by default. Only selected, de-identified and approved answers may become public knowledge articles.", "Privacy"),
    faq("Should I include the patient's name?", "No. Please do not enter patient names, hospital numbers or identifying images. Age, sex, weight and relevant conditions are enough.", "Privacy"),
    faq("How do I report a suspected adverse drug reaction?", "Tell us in an enquiry so we can route it to hospital pharmacovigilance, and also use the national regulator's reporting channels.", "Safety"),
    faq("What does the verified badge mean?", "A DIU reviewer has checked professional credentials. It does not mean a comment is an official DIU position.", "Community"),
  ];

  const dc = (title: string, cat: string, body: string, days: number, authorEmail: string) =>
    mk({ title, category: cat, body, authorId: by(authorEmail)._id, status: "visible", locked: false, pinned: false, isSample: true }, days);
  const disc = [
    dc("Community guidelines: please read first", "Drug information", "Welcome. Be respectful, never post patient-identifiable information, and do not give individualised medical advice. Comments are user-generated and are not official DIU positions.", 40, "moderator@diu.example"),
    dc("Practical approaches to de-escalating antibiotics at 48 to 72 hours", "Antimicrobial stewardship", "How are other teams documenting the 48 to 72 hour review? Interested in templates that worked.", 12, "pharmacist.user@diu.example"),
    dc("Which sources do you trust for pregnancy and lactation questions?", "Pharmacotherapy", "Sharing a short list of references I use and what to do when sources disagree.", 6, "pharmacist.user@diu.example"),
  ];
  disc[0].pinned = true;
  const comments = [
    mk({ targetType: "discussion", targetId: disc[1]._id, parentId: null, body: "We use a one-line prompt in the chart: indication, culture result, plan. It cut missed reviews noticeably.", userId: by("pharmacist.user@diu.example")._id, status: "visible" }, 10),
  ];

  const tpl = (key: string, subject: string, body: string) => mk({ key, subject, body });
  const templates = [
    tpl("enquiry_received", "We received your enquiry {ref}", "Your enquiry {ref} has been received and is awaiting triage."),
    tpl("clarification", "More information needed for {ref}", "The DIU needs more information. Please sign in or use the tracking page to reply."),
    tpl("response_ready", "A response is ready for {ref}", "Your response is ready. Please sign in or use the tracking page to view it securely."),
    tpl("verification", "Verify your email", "Use the link provided to verify your email address."),
    tpl("password_reset", "Reset your password", "Use the link provided to reset your password. If you did not request it, ignore this email."),
    tpl("moderation", "A moderation decision on your contribution", "A moderator reviewed your contribution. You may appeal through the Contact page."),
  ];

  // sample enquiries (excluded from public stats)
  const pharm = by("pharmacist@diu.example"), rev = by("reviewer@diu.example"), coord = by("coordinator@diu.example");
  const E = (n: number, status: string, o: Record<string, unknown>, days: number) =>
    mk({
      reference: `FMC-DIU-${new Date().getFullYear()}-${String(n).padStart(5, "0")}`, status, urgency: "routine", isSample: true,
      requester: { name: "Sample Requester", email: "requester@diu.example", category: "Pharmacist", institution: "Sample Hospital" }, requesterId: by("pharmacist.user@diu.example")._id,
      purposes: ["Dose determination"], types: ["Dose"], assignedTo: [], attachments: [], messages: [], notes: [], ...o,
    }, days);
  const enquiries = [
    E(1, "Submitted", { drug: "Amoxicillin", question: "What is the maximum recommended dose for an adult with a lower respiratory tract infection?", background: "Sample enquiry.", urgency: "routine" }, 1),
    E(2, "Pending review", { drug: "Ceftriaxone", question: "Can ceftriaxone be co-administered with calcium gluconate in an adult?", purposes: ["Compatibility"], types: ["Compatibility"], urgency: "urgent" }, 3),
    E(3, "In research", { drug: "Metformin", question: "Is metformin safe in a patient with eGFR 35?", purposes: ["Safety / monitoring"], types: ["Contraindication"], assignedTo: [pharm._id], patient: { age: "62", sex: "F", weight: "70", conditions: "T2DM, CKD stage 3b" } }, 5),
    E(4, "Under review", { drug: "Paracetamol", question: "Maximum daily paracetamol in an adult with chronic alcohol use?", assignedTo: [pharm._id], purposes: ["Safety / monitoring"], types: ["Dose"] }, 7),
    E(5, "Responded", { drug: "Artemether-lumefantrine", question: "Dose per administration for a 38 kg adolescent?", assignedTo: [pharm._id], requester: { name: "Sample Public User", email: "public@diu.example", category: "General public" }, requesterId: by("public@diu.example")._id }, 14),
    E(6, "Awaiting requester", { drug: "Amlodipine", question: "Can I take amlodipine with simvastatin?", purposes: ["Interaction"], types: ["Interaction"], assignedTo: [pharm._id] }, 4),
  ];
  const activities = enquiries.map((e) => mk({ enquiryId: e._id, actorId: null, actorName: "System", action: "created", note: "Enquiry submitted", timestamp: e.createdAt }, 1));
  const resp = mk({
    enquiryId: enquiries[4]._id, version: 1, questionSummary: enquiries[4].question, background: "Adolescent, 38 kg (sample).",
    searchStrategy: "Sample: product information and national malaria treatment guidelines searched; no limitations recorded.",
    evidence: "Sample evidence list.", findings: "Dosing is by weight band; 35 kg and above take 4 tablets per dose.",
    response: "At 38 kg the weight band for 4 tablets per dose applies, six doses over three days, taken with fatty food. (Sample response.)",
    clinical: "Confirm diagnosis and exclude severe malaria. Repeat the dose if vomited within 30 minutes.", references: [ref("Sample", "National malaria treatment guideline (replace)")],
    preparedBy: pharm._id, preparedByName: pharm.name, reviewerId: rev._id, reviewerName: rev.name, approvalState: "delivered", approvedAt: iso(12), deliveredAt: iso(11), locked: true,
  }, 12);
  enquiries[4].responseId = resp._id;

  return {
    users, drugs, publications, faqs, discussions: disc, comments, templates, enquiries, enquiryActivities: activities,
    enquiryResponses: [resp], settings: [], notifications: [], likes: [], bookmarks: [], reports: [], subscribers: [],
    feedback: [], auditLogs: [mk({ actorId: coord._id, action: "seed", resourceType: "system", metadata: { note: "Sample data created" }, timestamp: iso(0) }, 0)],
    deliveryLogs: [], counters: [{ _id: "enquiry-" + new Date().getFullYear(), n: 6, createdAt: iso(0), updatedAt: iso(0) } as Doc],
    moderationLog: [], verificationRequests: [],
  };
}
