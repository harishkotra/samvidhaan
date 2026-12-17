import type { Article } from "./types";

export const article21: Article = {
  slug: "21",
  number: "21",
  title: "Protection of life and personal liberty",
  part: "Part III · Fundamental Rights",
  text: "No person shall be deprived of his life or personal liberty except according to procedure established by law.",
  textNote:
    "The text has not changed since 1950. What changed, again and again, is what the words were understood to mean.",
  span: "1950 → 2026",
  intro:
    "Article 21 is the shortest of the great rights and the longest of its stories. In 1950 it protected little more than the body against unlawful confinement. Today the Supreme Court reads it as a guarantee of dignity, fair procedure, privacy and much else. This is how that happened.",
  suggestedQuestions: [
    "Why did the interpretation of Article 21 change?",
    "Did Maneka Gandhi overrule A.K. Gopalan?",
    "What did the judges disagree about in Puttaswamy?",
    "How did privacy become a fundamental right?",
    "What parts of this interpretation are still unsettled?",
  ],
  milestones: [
    {
      slug: "ak-gopalan",
      year: 1950,
      dateLabel: "1950",
      kind: "judgment",
      caseName: "A.K. Gopalan v. State of Madras",
      citation: "AIR 1950 SC 27",
      court: "Supreme Court of India · 6 judges",
      headline: "Liberty, read narrowly.",
      summary:
        "The first reading of Article 21 treated personal liberty as freedom from physical confinement, and treated the fundamental rights as separate compartments. A procedure was valid if a competent legislature had enacted it.",
      whyItMatters:
        "For twenty-eight years this was the governing reading of Article 21. Maneka Gandhi would later reopen almost every part of it.",
      background: [
        "A.K. Gopalan was detained under the Preventive Detention Act, 1950, a law passed soon after independence that allowed detention without trial. He challenged his detention by habeas corpus, in one of the Supreme Court's earliest fundamental-rights cases.",
        "The petition asked whether a detention law had to satisfy Articles 19 and 21 as well as Article 22, or whether Article 22 was a self-contained code.",
      ],
      questions: [
        "Does 'procedure established by law' include review of whether the procedure is fair, or only whether the law was validly enacted?",
        "Is Article 22 the exhaustive procedure for preventive detention, leaving Article 21 with no independent role?",
        "Does 'personal liberty' mean freedom from physical restraint, or a wider set of freedoms?",
      ],
      holdings: [
        "The majority read the fundamental rights as operating in separate compartments: Article 19 had no application to a detention law, and Article 22 governed preventive detention.",
        "'Procedure established by law' was read as procedure prescribed by a validly enacted statute, not as the American 'due process' standard.",
        "The Preventive Detention Act was largely upheld, though some provisions were read down.",
      ],
      opinions: [
        "The decision was not unanimous. Fazl Ali J differed from the majority on how Articles 19, 21 and 22 relate to one another, arguing for a less compartmentalised reading.",
      ],
      changed:
        "It set the 'compartmental' reading of fundamental rights that would dominate until Maneka Gandhi.",
      laterTreatment:
        "Maneka Gandhi (1978) held that Gopalan's narrow reading of Article 21 was no longer good law. Puttaswamy (2017) built on the expanded reading. The specific holding on preventive detention procedure was superseded in significant part.",
      documentIds: ["gopalan-1950", "constitution-of-india"],
      themes: ["compartment theory", "preventive detention", "due process"],
      sources: [
        {
          label: "Judgment PDF in this archive",
          publisher: "Supreme Court Reports, 1950",
          url: "/sources/gopalan-1950.pdf",
          documentId: "gopalan-1950",
        },
        {
          label: "Constitution of India",
          publisher: "Legislative Department",
          url: "https://legislative.gov.in/constitution-of-india/",
          documentId: "constitution-of-india",
        },
      ],
      status: "published",
    },
    {
      slug: "kharak-singh",
      year: 1962,
      dateLabel: "1962",
      kind: "judgment",
      caseName: "Kharak Singh v. State of Uttar Pradesh",
      citation: "AIR 1963 SC 1295",
      court: "Supreme Court of India · 6 judges",
      headline: "Surveillance at the door.",
      summary:
        "A challenge to police surveillance regulations became the Court's first sustained encounter with privacy. The majority rejected privacy as an Article 21 right; a minority opinion read due process and privacy into the article.",
      whyItMatters:
        "The majority's rejection of privacy was the position that Puttaswamy would have to overrule fifty-five years later. The dissent is where the idea first took judicial form.",
      background: [
        "Kharak Singh was under police surveillance in Uttar Pradesh. The regulations allowed shadowing, secret picketing and domiciliary visits, including at night.",
        "He argued that these intrusions violated Articles 19 and 21. The case therefore forced the Court to say what 'personal liberty' included beyond freedom from arrest.",
      ],
      questions: [
        "Does Article 21 protect privacy, or only physical liberty?",
        "Can police regulations authorise intrusions into a person's home and movements?",
        "Should 'procedure established by law' be tested for reasonableness?",
      ],
      holdings: [
        "The majority held that 'personal liberty' in Article 21 was concerned with physical liberty and did not include a right to privacy.",
        "Domiciliary visits were nonetheless held unconstitutional as an unauthorised intrusion into the home.",
        "The Court declined to import 'due process' into Article 21.",
      ],
      opinions: [
        "Subba Rao J dissented, reading Article 21 as requiring a procedure that is just and reasonable and recognising privacy as an element of personal liberty.",
      ],
      changed:
        "It fixed a narrow, bodily reading of personal liberty for the next decade and a half, while planting the privacy argument in dissent.",
      laterTreatment:
        "Puttaswamy (2017) overruled Kharak Singh to the extent it held that privacy is not protected by the Constitution.",
      documentIds: ["kharak-singh-1962"],
      themes: ["privacy", "surveillance", "due process"],
      sources: [
        {
          label: "Supreme Court judgment repositories",
          publisher: "Supreme Court of India",
          url: "https://www.sci.gov.in/",
          documentId: "kharak-singh-1962",
        },
      ],
      status: "published",
    },
    {
      slug: "maneka-gandhi",
      year: 1978,
      dateLabel: "25 January 1978",
      kind: "judgment",
      caseName: "Maneka Gandhi v. Union of India",
      citation: "AIR 1978 SC 597",
      court: "Supreme Court of India · 7 judges",
      headline: "Procedure must be fair.",
      summary:
        "A seven-judge bench connected Articles 14, 19 and 21 and held that any procedure depriving a person of life or liberty must be fair, just and reasonable.",
      whyItMatters:
        "This is the hinge of Article 21's history. After 1978, the article asked not only whether a law existed, but whether it was fair.",
      background: [
        "Maneka Gandhi's passport was impounded. Reasons were not given to her, and she was not heard before the order was made.",
        "The case began as an administrative-law challenge under the Passports Act, but the bench used it to reconsider Gopalan's narrow reading of Article 21.",
      ],
      questions: [
        "Does 'procedure established by law' require the procedure to be fair, and not merely enacted?",
        "Are Articles 14, 19 and 21 interrelated rather than separate compartments?",
        "Does Gopalan's reading of Article 21 survive?",
      ],
      holdings: [
        "The procedure contemplated by Article 21 must be right, just and fair, and not arbitrary, fanciful or oppressive.",
        "Articles 14, 19 and 21 are not mutually exclusive; they are interrelated.",
        "The impounding order was set aside because the authority had not given reasons or a hearing consistent with natural justice.",
      ],
      opinions: [
        "The seven judges wrote separately. Bhagwati J's opinion contains the best-known statement of the fair-procedure doctrine; the bench did not speak with a single voice on every point.",
      ],
      changed:
        "It transformed Article 21 from a narrow guarantee against unlawful confinement into a source of procedural and substantive fairness.",
      laterTreatment:
        "Puttaswamy (2017) and countless later Article 21 decisions work within the framework Maneka Gandhi established. Gopalan's compartmental reading was held no longer good law.",
      documentIds: ["maneka-gandhi-1978"],
      themes: ["fair procedure", "privacy", "interrelated rights"],
      sources: [
        {
          label: "Judgment PDF (Supreme Court of India)",
          publisher: "Supreme Court of India",
          url: "https://api.sci.gov.in/jonew/judis/5154.pdf",
          documentId: "maneka-gandhi-1978",
        },
      ],
      status: "published",
    },
    {
      slug: "puttaswamy",
      year: 2017,
      dateLabel: "24 August 2017",
      kind: "judgment",
      caseName: "K.S. Puttaswamy v. Union of India",
      citation: "Privacy judgment · 9 judges",
      court: "Supreme Court of India · 9 judges",
      headline: "Privacy joins the constitutional family.",
      summary:
        "A nine-judge bench unanimously held that privacy is a fundamental right, protected as an intrinsic part of the freedoms in Part III and especially Article 21.",
      whyItMatters:
        "Privacy had been rejected in Kharak Singh and doubted in later cases. Puttaswamy settled the question and gave courts a proportionality framework for testing intrusions.",
      background: [
        "Challenges to the Aadhaar biometric identity scheme raised whether collecting and linking biometric data violated privacy.",
        "Because earlier decisions had questioned whether privacy was a fundamental right at all, the Court constituted a nine-judge bench to decide that question first. The privacy judgment was delivered on 24 August 2017; the Aadhaar scheme itself was considered separately.",
      ],
      questions: [
        "Is privacy a fundamental right under the Constitution?",
        "What is the relationship between privacy, dignity, liberty and the freedoms in Part III?",
        "When can the State restrict privacy?",
      ],
      holdings: [
        "Privacy is a fundamental right inherent in the Constitution, not a gift from the State.",
        "M.P. Sharma and Kharak Singh, insofar as they held that privacy is not protected, were overruled.",
        "The right is not absolute: restrictions must satisfy the tests articulated across the opinions, notably legality, a legitimate state aim, proportionality and procedural safeguards.",
      ],
      opinions: [
        "All nine judges agreed on the conclusion, but each wrote separately. Chandrachud J articulated the fourfold test: legality, legitimate state aim, proportionality and procedural safeguards. Other opinions emphasised informational privacy, dignity, and the theoretical foundations of the right in different ways.",
        "The Supreme Court's own summary is a better guide to who said what than any single paraphrase.",
      ],
      changed:
        "It recognised privacy as part of the constitutional order and supplied the proportionality framework that later cases apply.",
      laterTreatment:
        "The Aadhaar judgment (2018) applied proportionality and upheld the scheme with modifications. Privacy principles now feed into cases on data protection, surveillance, reproductive autonomy and criminal procedure.",
      documentIds: ["puttaswamy-2017"],
      themes: [
        "privacy",
        "proportionality",
        "dignity",
        "informational privacy",
      ],
      sources: [
        {
          label: "Landmark judgment summaries",
          publisher: "Supreme Court of India",
          url: "https://www.sci.gov.in/view-pdf/?diary_no=350712012&type=j&order_date=2017-08-24&from=latest_judgements_order",
          documentId: "puttaswamy-2017",
        },
      ],
      status: "published",
    },
    {
      slug: "subsequent-developments",
      year: 2026,
      dateLabel: "2025 – 2026",
      kind: "open-chapter",
      caseName: "The interpretation continues",
      court: "Supreme Court of India",
      headline: "An open chapter.",
      summary:
        "Article 21 is now among the most-litigated provisions in the Constitution. This chapter holds later applications of Article 21 and privacy principles that have been verified and ingested into the corpus.",
      whyItMatters:
        "A history that stops at its famous cases is a history of heroics, not of the law. The everyday life of Article 21 is in later applications, and each one has to be checked against a real judgment.",
      background: [
        "Broad lines of development include digital privacy and data protection, proportionality review of state action, environmental and livelihood claims, and procedural fairness in the criminal process.",
        "These are themes, not claims about particular recent decisions. No case is listed here until its text, citation and holding have been checked against an official source.",
      ],
      questions: [
        "Which later judgments extend the privacy reasoning of Puttaswamy?",
        "Where has the Court narrowed or distinguished the wide reading of Article 21?",
        "How do lower courts apply the proportionality test in practice?",
      ],
      holdings: [],
      opinions: [
        "This chapter is deliberately left open in the MVP. Documents added through the ingestion pipeline appear here once verified.",
      ],
      changed:
        "Pending verification. The architecture is designed for the corpus to grow without changing the interface.",
      laterTreatment:
        "Nothing is asserted about 2025–26 decisions beyond what has been ingested and checked.",
      documentIds: ["subsequent-applications"],
      themes: ["data protection", "proportionality", "open questions"],
      sources: [
        {
          label: "Supreme Court of India",
          publisher: "Supreme Court of India",
          url: "https://www.sci.gov.in/",
          documentId: "subsequent-applications",
        },
      ],
      status: "open",
    },
  ],
};

export function getMilestone(slug: string) {
  return article21.milestones.find((milestone) => milestone.slug === slug);
}
