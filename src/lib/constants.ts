export const SITE = {
  name: "FMC Keffi Drug Information Unit",
  short: "FMCK DIU",
  tagline: "Knowledge. Evidence. Better Medication Use.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export const REQUESTER_CATEGORIES = [
  "Doctor", "Pharmacist", "Intern pharmacist", "House officer", "Nurse", "Pharmacy technician",
  "Other healthcare professional", "Pharmacy student", "Medical student", "Other student",
  "Patient", "Caregiver", "General public",
] as const;
export const PROFESSIONAL_CATEGORIES = REQUESTER_CATEGORIES.slice(0, 7);

export const PURPOSES = [
  "Patient treatment / management", "Drug selection", "Dose determination", "ADR assessment", "Interaction",
  "Compatibility", "Safety / monitoring", "Pregnancy / lactation", "Administration", "Storage / stability",
  "Research / academic", "General education",
] as const;

export const ENQUIRY_TYPES = [
  "Identification", "Indication", "Dose", "Administration", "Contraindication", "Precaution", "Adverse effect",
  "Interaction", "Pharmacokinetics", "Pharmacodynamics", "Toxicity / overdose", "Special populations",
  "Compatibility", "Comparative evaluation", "Availability", "Other",
] as const;

export const URGENCY = [
  { value: "emergency", label: "Immediate concern", hint: "Possible emergency. Use hospital clinical channels first." },
  { value: "urgent", label: "Urgent", hint: "Affects a current patient-care decision." },
  { value: "routine", label: "Routine", hint: "Needed within normal working days." },
  { value: "academic", label: "Academic / non-urgent", hint: "Study, research or general interest." },
] as const;

export const STATUSES = [
  "Submitted", "Pending review", "Awaiting requester", "Assigned", "In research", "Draft response",
  "Under review", "Approved", "Responded", "Closed", "Reopened", "Declined/referred",
] as const;
export type Status = (typeof STATUSES)[number];

export const TRANSITIONS: Record<Status, Status[]> = {
  Submitted: ["Pending review", "Declined/referred"],
  "Pending review": ["Awaiting requester", "Assigned", "Declined/referred"],
  "Awaiting requester": ["Pending review", "Declined/referred", "Closed"],
  Assigned: ["In research", "Awaiting requester", "Declined/referred"],
  "In research": ["Draft response", "Awaiting requester"],
  "Draft response": ["Under review", "In research"],
  "Under review": ["Approved", "Draft response"],
  Approved: ["Responded"],
  Responded: ["Closed", "Reopened"],
  Closed: ["Reopened"],
  Reopened: ["Assigned", "In research", "Pending review"],
  "Declined/referred": ["Reopened", "Closed"],
};

export const PUBLICATION_TYPES = [
  { value: "article", label: "Drug information article" },
  { value: "bulletin", label: "Drug safety bulletin" },
  { value: "infographic", label: "Infographic" },
  { value: "video", label: "Educational video" },
  { value: "newsletter", label: "Newsletter" },
  { value: "resource", label: "Downloadable resource" },
] as const;

export const CONTENT_STATUSES = [
  "draft", "in-review", "revision-requested", "approved", "scheduled", "published", "archived", "withdrawn",
] as const;

export const DISCUSSION_CATEGORIES = [
  "Clinical pharmacy", "Pharmacotherapy", "Pharmacovigilance", "Antimicrobial stewardship",
  "Drug information", "Medication safety", "Pharmacy education",
];

export const PUB_CATEGORIES = [
  "Medication safety", "Antimicrobials", "Pharmacovigilance", "Cardiovascular", "Infectious disease",
  "Pregnancy & lactation", "Practice & education",
];

export const DEFAULT_SETTINGS = {
  referenceFormat: "FMC-DIU-{YYYY}-{SEQ5}",
  allowGuestEnquiries: true,
  serviceHours: "Monday to Friday, 8:00 am – 4:00 pm (WAT). Out-of-hours enquiries are queued for the next working day.",
  responseGuidance: "Responses are prepared, reviewed and approved by DIU pharmacists. Urgency labels help us triage; they are not a promise of a response time.",
  escalationText: "This online queue is NOT an emergency service. For an emergency, overdose or serious reaction, go to the hospital Accident & Emergency unit or contact the clinical team on duty immediately.",
  disclaimer: "Content on this website is educational and does not replace clinical judgement, individual patient assessment or emergency care.",
  contactEmail: "diu@fmckeffi.example",
  contactPhone: "+234 000 000 0000",
  address: "Drug Information Unit, Department of Pharmacy, Federal Medical Centre, Keffi, Nasarawa State, Nigeria",
  senderName: "FMC Keffi DIU",
};
