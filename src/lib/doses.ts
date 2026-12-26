export const DOSES = [
  { claim: "You can stop antibiotics as soon as you feel better.", fact: false, why: "Take them as your prescriber directed. If you think you should stop early, ask a doctor or pharmacist first.", tip: "Take antibiotics only when prescribed, and follow the directions you were given." },
  { claim: "Herbal remedies can change how your prescribed medicines work.", fact: true, why: "Tell your pharmacist about every herbal product, supplement or tonic you take.", tip: "Carry a list of everything you take, herbs included, to every hospital or pharmacy visit." },
  { claim: "A kitchen spoon is fine for measuring a child's syrup.", fact: false, why: "Kitchen spoons vary in size. Use the cup, syringe or spoon that came with the medicine.", tip: "Measure children’s medicines only with a marked cup, spoon or oral syringe." },
  { claim: "Two different brands can contain the same medicine.", fact: true, why: "Check the active ingredient so you don't take a double dose, especially with pain and cold remedies.", tip: "Read the active ingredient on the pack before taking a second product." },
  { claim: "Leftover medicine is safe to share with someone who has the same symptoms.", fact: false, why: "The same symptoms can have different causes, and a medicine that suits you may harm them.", tip: "Never share prescription medicines. Ask a pharmacist how to dispose of leftovers." },
  { claim: "Where you store a medicine affects how well it works.", fact: true, why: "Heat and damp can damage medicines. Follow the storage instructions on the pack.", tip: "Keep medicines as the pack says, away from heat, damp and children’s reach." },
  { claim: "Antibiotics cure the common cold.", fact: false, why: "Colds are caused by viruses. Antibiotics act on bacteria, not viruses.", tip: "For a cold, ask a pharmacist about symptom relief, and see a doctor if it gets worse." },
  { claim: "Some medicines should not be crushed or split.", fact: true, why: "Some tablets release slowly or have a protective coat. Ask a pharmacist before changing them.", tip: "Ask before you crush, split or open any tablet or capsule." },
  { claim: "If you miss a dose, always take two next time.", fact: false, why: "Doubling can be harmful. Check the leaflet or ask a pharmacist what to do for that medicine.", tip: "Know your missed-dose plan before you need it. Never double up without advice." },
];
export const today = () => {
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  const n = Math.floor(Date.parse(day) / 864e5) * 3;
  return { day, set: [0, 1, 2].map((i) => DOSES[(n + i) % DOSES.length]) };
};
export const REACTIONS = ["like", "love", "insight", "thanks"] as const;
