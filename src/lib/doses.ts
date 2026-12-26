export const DOSES = [
  { claim: "You can stop antibiotics as soon as you feel better.", fact: false, why: "Take them as your prescriber directed. If you think you should stop early, ask a doctor or pharmacist first." },
  { claim: "Herbal remedies can change how your prescribed medicines work.", fact: true, why: "Tell your pharmacist about every herbal product, supplement or tonic you take." },
  { claim: "A kitchen spoon is fine for measuring a child's syrup.", fact: false, why: "Kitchen spoons vary in size. Use the cup, syringe or spoon that came with the medicine." },
  { claim: "Two different brands can contain the same medicine.", fact: true, why: "Check the active ingredient so you don't take a double dose, especially with pain and cold remedies." },
  { claim: "Leftover medicine is safe to share with someone who has the same symptoms.", fact: false, why: "The same symptoms can have different causes, and a medicine that suits you may harm them." },
  { claim: "Where you store a medicine affects how well it works.", fact: true, why: "Heat and damp can damage medicines. Follow the storage instructions on the pack." },
];
export const today = () => {
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  return { day, ...DOSES[Math.floor(Date.parse(day) / 864e5) % DOSES.length] };
};
export const REACTIONS = ["👍", "❤️", "😮", "🙏"] as const;
