// VAJRA AUDITING — Inbuilt Instagram Policy & Indian Legal Knowledge Base

const LEGAL_DATABASE = {
  instagram_guidelines: [
    { category: "Violence & Incitement", rule: "Threats of violence, incitement to harm, praise/support of dangerous organizations or individuals." },
    { category: "Hate Speech & Bullying", rule: "Attacks based on race, ethnicity, religion, caste, gender, sexual orientation, disability, or severe targeted harassment." },
    { category: "Adult Nudity & Sexual Activity", rule: "Explicit sexual content, non-consensual intimate imagery (NCII), sextortion, and sexual solicitation." },
    { category: "Child Safety (CSAM/CSAE)", rule: "Zero-tolerance policy against any sexual exploitation, abuse, or endangerment of minors." },
    { category: "Suicide & Self-Injury", rule: "Encouraging, instructing, or depicting self-harm or suicide." },
    { category: "Fraud, Scams & Deception", rule: "Phishing, financial scams, misleading deepfakes/manipulated media causing harm, impersonation accounts." },
    { category: "Intellectual Property", rule: "Unauthorized reposting of copyrighted videos, audio, photos, or trademark infringement." },
    { category: "Privacy & Doxxing", rule: "Sharing private personal information (phone numbers, addresses, IDs) without consent." }
  ],
  it_act_2000: [
    { section: "IT Act Sec 66C", title: "Identity Theft", summary: "Fraudulently using another person's electronic signature, password, or unique ID (up to 3 yrs + Rs. 1 lakh fine)." },
    { section: "IT Act Sec 66D", title: "Cheating by Personation", summary: "Impersonating someone online/fake profiles to deceive (up to 3 yrs + Rs. 1 lakh fine)." },
    { section: "IT Act Sec 66E", title: "Violation of Privacy", summary: "Capturing, publishing, or transmitting images of a private area without consent (up to 3 yrs or Rs. 2 lakh fine)." },
    { section: "IT Act Sec 67", title: "Obscene Material Online", summary: "Publishing/transmitting obscene material electronically (up to 3–5 yrs + Rs. 5–10 lakh fine)." },
    { section: "IT Act Sec 67A", title: "Sexually Explicit Material", summary: "Publishing sexually explicit acts electronically (up to 5–7 yrs + Rs. 10 lakh fine)." },
    { section: "IT Act Sec 67B", title: "CSAM / Child Exploitation", summary: "Creating, sharing, or collecting sexually explicit material depicting minors (up to 5–7 yrs + Rs. 10 lakh fine)." },
    { section: "IT Act Sec 79(3)(b)", title: "Intermediary Takedown Obligation", summary: "Platform loses safe-harbour immunity if it fails to remove unlawful content upon actual knowledge." }
  ],
  bns_2023: [
    { section: "BNS Sec 74", title: "Sexual Harassment", summary: "Unwelcome sexual overtures or sexually coloured remarks (up to 1–3 yrs + fine)." },
    { section: "BNS Sec 76", title: "Voyeurism", summary: "Disseminating private images of a woman without consent (1–7 yrs + fine)." },
    { section: "BNS Sec 77", title: "Cyber Stalking", summary: "Monitoring a woman's electronic communication or repeated unwanted contact (up to 3–5 yrs + fine)." },
    { section: "BNS Sec 78", title: "Insulting Modesty", summary: "Words, gestures, or media intruding on privacy or insulting modesty of a woman (up to 3 yrs + fine)." },
    { section: "BNS Sec 194", title: "Promoting Enmity / Hate Speech", summary: "Promoting hatred/disharmony between groups on religion, caste, or language (up to 3 yrs + fine)." },
    { section: "BNS Sec 306", title: "Extortion / Sextortion", summary: "Online blackmail inducing money/property via fear of defamation or injury (up to 7 yrs + fine)." },
    { section: "BNS Sec 317", title: "Cheating by Personation", summary: "Pretending to be another person to cheat (up to 5 yrs + fine)." },
    { section: "BNS Sec 334", title: "Forgery / Deepfakes", summary: "Creating false electronic records/morphed media to harm reputation or cheat (up to 3–7 yrs + fine)." },
    { section: "BNS Sec 349", title: "Criminal Intimidation", summary: "Online threats of injury to person, reputation, or property (up to 2–7 yrs + fine)." },
    { section: "BNS Sec 351", title: "Public Mischief", summary: "Circulating false rumours/alarming news causing public fear or enmity (up to 3 yrs + fine)." },
    { section: "BNS Sec 354", title: "Defamation", summary: "Publishing imputations intending to harm a person's reputation." }
  ]
};

function getLegalReferenceText() {
  const igList = LEGAL_DATABASE.instagram_guidelines.map(g => `- ${g.category}: ${g.rule}`).join("\n");
  const itList = LEGAL_DATABASE.it_act_2000.map(i => `- ${i.section} (${i.title}): ${i.summary}`).join("\n");
  const bnsList = LEGAL_DATABASE.bns_2023.map(b => `- ${b.section} (${b.title}): ${b.summary}`).join("\n");
  return `INSTAGRAM COMMUNITY STANDARDS:\n${igList}\n\nINFORMATION TECHNOLOGY ACT, 2000:\n${itList}\n\nBHARATIYA NYAYA SANHITA (BNS), 2023:\n${bnsList}`;
}

if (typeof module !== 'undefined') {
  module.exports = { getLegalReferenceText };
}
