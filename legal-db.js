// VAJRA-AUDIT v2.0 — Inbuilt Legal Knowledge Base
// Extracted from Bharatiya Nyaya Sanhita (BNS), 2023 & Information Technology Act, 2000

const LEGAL_DATABASE = {
  it_act_2000: [
    { section: "IT Act Sec 66C", title: "Identity Theft", summary: "Fraudulently or dishonestly making use of the electronic signature, password or any other unique identification feature of any other person (up to 3 years imprisonment + fine up to Rs. 1 lakh)." },
    { section: "IT Act Sec 66D", title: "Cheating by Personation using Computer Resource", summary: "Impersonating someone online/fake profiles to cheat or deceive using a communication device or computer resource (up to 3 years imprisonment + fine up to Rs. 1 lakh)." },
    { section: "IT Act Sec 66E", title: "Violation of Privacy", summary: "Intentionally or knowingly capturing, publishing or transmitting the image of a private area of any person without consent (up to 3 years imprisonment or fine up to Rs. 2 lakh, or both)." },
    { section: "IT Act Sec 66F", title: "Cyber Terrorism", summary: "Threatening unity, integrity, security or sovereignty of India or striking terror via computer resources (imprisonment up to life)." },
    { section: "IT Act Sec 67", title: "Publishing/Transmitting Obscene Material in Electronic Form", summary: "Publishing or transmitting lascivious or prurient material electronically (1st conviction: up to 3 years + Rs. 5 lakh fine; subsequent: up to 5 years + Rs. 10 lakh fine)." },
    { section: "IT Act Sec 67A", title: "Sexually Explicit Material in Electronic Form", summary: "Publishing or transmitting material containing sexually explicit act or conduct electronically (1st conviction: up to 5 years + Rs. 10 lakh fine; subsequent: up to 7 years + Rs. 10 lakh fine)." },
    { section: "IT Act Sec 67B", title: "Child Sexual Exploitation Material (CSAM)", summary: "Publishing, transmitting, creating, collecting, or facilitating material depicting children (<18) in sexually explicit or obscene manner (1st: up to 5 years + Rs. 10 lakh; subsequent: up to 7 years + Rs. 10 lakh)." },
    { section: "IT Act Sec 72 & 72A", title: "Breach of Confidentiality & Privacy", summary: "Unauthorized disclosure of electronic records or personal information without consent (up to 2–3 years imprisonment and/or fine up to Rs. 1–5 lakh)." },
    { section: "IT Act Sec 79(3)(b)", title: "Intermediary Due Diligence & Takedown Obligation", summary: "Intermediary loses safe-harbour immunity if it fails to expeditiously remove or disable access to unlawful material upon receiving actual knowledge or legal notice." }
  ],
  bns_2023: [
    { section: "BNS Sec 72", title: "Disclosure of Identity of Victim", summary: "Printing or publishing name/matter revealing identity of victims of sexual offences (up to 2 years imprisonment + fine)." },
    { section: "BNS Sec 74", title: "Sexual Harassment", summary: "Unwelcome sexual overtures, demand for sexual favours, showing pornography against will, or making sexually coloured remarks (up to 1–3 years imprisonment and/or fine)." },
    { section: "BNS Sec 76", title: "Voyeurism", summary: "Watching, capturing, or disseminating images of a woman engaging in a private act without consent (1st: 1–3 years + fine; subsequent: 3–7 years + fine)." },
    { section: "BNS Sec 77", title: "Stalking (including Cyber Stalking)", summary: "Monitoring a woman's use of the internet, email, or electronic communication or repeatedly contacting despite clear disinterest (1st: up to 3 years + fine; subsequent: up to 5 years + fine)." },
    { section: "BNS Sec 78", title: "Insulting Modesty of a Woman", summary: "Words, gestures, sounds, or exhibiting objects intended to insult modesty or intrude upon privacy of a woman (up to 3 years simple imprisonment + fine)." },
    { section: "BNS Sec 194", title: "Promoting Enmity / Hate Speech", summary: "Promoting disharmony, enmity, hatred or ill-will between groups on grounds of religion, race, language, caste, or community via electronic communication (up to 3 years and/or fine)." },
    { section: "BNS Sec 195", title: "Imputations Prejudicial to National Integration", summary: "Publishing false/misleading information or assertions via electronic communication jeopardising sovereignty, unity, integrity or causing group enmity (up to 3 years and/or fine)." },
    { section: "BNS Sec 292 & 293", title: "Obscene Content & Distribution to Minors", summary: "Publicly exhibiting or circulating obscene content in electronic form (Sec 292: up to 2–5 years) or to children under 18 (Sec 293: up to 3–7 years)." },
    { section: "BNS Sec 297", title: "Outraging Religious Feelings", summary: "Deliberate and malicious acts via electronic means intended to outrage religious feelings of any class (up to 3 years and/or fine)." },
    { section: "BNS Sec 306", title: "Extortion (including Sextortion / Online Blackmail)", summary: "Putting a person in fear of injury/defamation via electronic device to dishonestly induce delivery of money/property (up to 7 years and/or fine)." },
    { section: "BNS Sec 316 & 317", title: "Cheating & Cheating by Personation", summary: "Deceiving fraudulently/dishonestly (Sec 316) or pretending to be another real/imaginary person (Sec 317: up to 5 years and/or fine)." },
    { section: "BNS Sec 333 & 334", title: "False Electronic Record & Forgery (Morphing/Deepfakes)", summary: "Making a false electronic record/document with intent to cause injury, cheat, or harm reputation (Sec 334(4): up to 3 years + fine; for cheating: up to 7 years + fine)." },
    { section: "BNS Sec 349", title: "Criminal Intimidation (Online Threats)", summary: "Threatening injury to person, reputation, or property, including anonymous threats (up to 2–7 years + fine)." },
    { section: "BNS Sec 351", title: "Statements Conducing to Public Mischief", summary: "Publishing/circulating false information, rumours, or alarming news via electronic means causing public fear, alarm, or group enmity (up to 3 years and/or fine)." },
    { section: "BNS Sec 354", title: "Defamation", summary: "Making or publishing any imputation by words, signs, or visible representations intending to harm reputation." }
  ]
};

// Format legal DB as compact reference text for Gemini System Prompt
function getLegalReferenceText() {
  const itList = LEGAL_DATABASE.it_act_2000.map(i => `- ${i.section} (${i.title}): ${i.summary}`).join("\n");
  const bnsList = LEGAL_DATABASE.bns_2023.map(b => `- ${b.section} (${b.title}): ${b.summary}`).join("\n");
  return `INFORMATION TECHNOLOGY ACT, 2000:\n${itList}\n\nBHARATIYA NYAYA SANHITA (BNS), 2023:\n${bnsList}`;
}
