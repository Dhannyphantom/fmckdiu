export const DOSES = [
  { claim: "You can stop antibiotics as soon as you feel better.", fact: false, why: "Take them as your prescriber directed. If you think you should stop early, ask a doctor or pharmacist first." },
  { claim: "Herbal remedies can change how your prescribed medicines work.", fact: true, why: "Tell your pharmacist about every herbal product, supplement or tonic you take." },
  { claim: "A kitchen spoon is fine for measuring a child's syrup.", fact: false, why: "Kitchen spoons vary in size. Use the cup, syringe or spoon that came with the medicine." },
  { claim: "Two different brands can contain the same medicine.", fact: true, why: "Check the active ingredient so you don't take a double dose, especially with pain and cold remedies." },
  { claim: "Leftover medicine is safe to share with someone who has the same symptoms.", fact: false, why: "The same symptoms can have different causes, and a medicine that suits you may harm them." },
  { claim: "Where you store a medicine affects how well it works.", fact: true, why: "Heat and damp can damage medicines. Follow the storage instructions on the pack." },
  { claim: "Antibiotics cure the common cold.", fact: false, why: "Colds are caused by viruses. Antibiotics act on bacteria, not viruses." },
  { claim: "Some medicines should not be crushed or split.", fact: true, why: "Some tablets release slowly or have a protective coat. Ask a pharmacist before changing them." },
  { claim: "If you miss a dose, always take two next time.", fact: false, why: "Doubling can be harmful. Check the leaflet or ask a pharmacist what to do for that medicine." },
];
export const today = () => {
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  const n = Math.floor(Date.parse(day) / 864e5) * 3;
  return { day, set: [0, 1, 2].map((i) => DOSES[(n + i) % DOSES.length]) };
};
export const REACTIONS = ["like", "love", "insight", "thanks"] as const;
