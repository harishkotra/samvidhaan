import type { SavantAnswer } from "@/lib/savant/schema";

export type ArchivalAnswer = {
  id: string;
  question: string;
  shortLabel: string;
  answer: SavantAnswer;
};

/**
 * Answers written and checked by a human, used when the Savant API is not
 * configured or not reachable. They are never presented as model output.
 */
export const archivalAnswers: ArchivalAnswer[] = [
  {
    id: "why-change",
    question: "Why did the interpretation of Article 21 change?",
    shortLabel: "Why the interpretation changed",
    answer: {
      answer:
        "Because the Supreme Court stopped reading Article 21 as a self-contained rule about arrest and confinement, and began reading it as a guarantee of fair procedure. The words did not change; the standard used to judge a law that deprives someone of life or liberty did.",
      historical_context:
        "In A.K. Gopalan (1950) the Court treated the fundamental rights as separate compartments and read 'procedure established by law' as procedure enacted by a competent legislature. Kharak Singh (1962) kept the narrow reading of personal liberty, though Subba Rao J dissented and recognised privacy. In Maneka Gandhi (1978) a seven-judge bench held that Articles 14, 19 and 21 are interrelated and that the procedure must be fair, just and reasonable. Puttaswamy (2017) extended that expanded reading to privacy, recognising it as an intrinsic part of the freedoms in Part III.",
      milestones: [
        {
          year: 1950,
          case: "A.K. Gopalan",
          relevance: "Set the narrow, compartmental reading of Article 21.",
        },
        {
          year: 1962,
          case: "Kharak Singh",
          relevance: "The majority rejected privacy; the dissent read in fairness and privacy.",
        },
        {
          year: 1978,
          case: "Maneka Gandhi",
          relevance: "Held that procedure under Article 21 must be fair, just and reasonable.",
        },
        {
          year: 2017,
          case: "Puttaswamy",
          relevance: "Recognised privacy as a fundamental right within Part III.",
        },
      ],
      connections: [
        {
          from: "A.K. Gopalan",
          to: "Maneka Gandhi",
          relationship: "Narrow reading held no longer good law",
        },
        {
          from: "Kharak Singh",
          to: "Puttaswamy",
          relationship: "Privacy holding overruled",
        },
        {
          from: "Maneka Gandhi",
          to: "Puttaswamy",
          relationship: "Expanded reading extended to privacy",
        },
      ],
      judicial_disagreements: [
        "Gopalan was not unanimous, and Maneka Gandhi was decided after argument across several separate opinions.",
        "In Kharak Singh, the majority and Subba Rao J took opposite views on whether privacy is part of Article 21.",
      ],
      unsettled_questions: [
        "How strictly the proportionality test should be applied to ordinary administrative action.",
        "How far Article 21 should carry positive obligations, such as environmental or livelihood claims.",
      ],
      citations: [
        { document: "A.K. Gopalan v. State of Madras" },
        { document: "Kharak Singh v. State of Uttar Pradesh" },
        { document: "Maneka Gandhi v. Union of India" },
        { document: "K.S. Puttaswamy v. Union of India" },
      ],
    },
  },
  {
    id: "maneka-gopalan",
    question: "Did Maneka Gandhi overrule A.K. Gopalan?",
    shortLabel: "Did Maneka overrule Gopalan?",
    answer: {
      answer:
        "Yes, in substance, on the reading of Article 21. Maneka Gandhi held that Gopalan's view of Article 21 as a separate compartment, governed only by Article 22 in preventive detention, was no longer good law. Courts describe it as overruled to that extent rather than as a case erased entirely.",
      historical_context:
        "Gopalan (1950) read Articles 19, 21 and 22 as separate codes. Maneka Gandhi (1978) rejected that structure and held that Article 21's procedure must be fair, just and reasonable. Later cases, including Puttaswamy (2017), work from the Maneka framework.",
      milestones: [
        { year: 1950, case: "A.K. Gopalan", relevance: "The reading that was displaced." },
        { year: 1978, case: "Maneka Gandhi", relevance: "The decision that displaced it." },
      ],
      connections: [
        {
          from: "A.K. Gopalan",
          to: "Maneka Gandhi",
          relationship: "Overruled in substance on Article 21",
        },
      ],
      judicial_disagreements: [
        "The precise extent of the overruling has been described differently in later judgments, which is why 'overruled to that extent' is more accurate than a flat yes.",
      ],
      unsettled_questions: [
        "Which specific propositions of Gopalan on preventive detention survive.",
      ],
      citations: [
        { document: "A.K. Gopalan v. State of Madras" },
        { document: "Maneka Gandhi v. Union of India" },
      ],
    },
  },
  {
    id: "puttaswamy-disagreements",
    question: "What did the judges disagree about in Puttaswamy?",
    shortLabel: "Disagreements in Puttaswamy",
    answer: {
      answer:
        "Not the conclusion: all nine judges agreed that privacy is a fundamental right. They disagreed about why, and about how a court should test a restriction. The opinions differ in their theoretical foundations, in the weight given to dignity, liberty and informational privacy, and in the formulation of the proportionality standard.",
      historical_context:
        "The nine-judge bench was constituted to settle whether privacy was protected at all, after earlier decisions had doubted it. Each judge wrote separately. Chandrachud J set out a fourfold test: legality, a legitimate state aim, proportionality, and procedural safeguards. Other opinions developed different emphases, including informational privacy and the relationship between privacy and dignity.",
      milestones: [
        {
          year: 2017,
          case: "Puttaswamy",
          relevance: "Nine opinions, one conclusion on the right.",
        },
      ],
      connections: [
        {
          from: "Kharak Singh",
          to: "Puttaswamy",
          relationship: "Earlier privacy holding overruled",
        },
      ],
      judicial_disagreements: [
        "The theoretical basis of the right: dignity, liberty, autonomy, or a combination.",
        "The structure of proportionality review and how much deference the State should receive.",
        "The scope of informational privacy as distinct from privacy of the body, home and decisions.",
      ],
      unsettled_questions: [
        "How the different formulations of the test will be consolidated in later cases.",
        "How proportionality will be applied to large identity and surveillance systems.",
      ],
      citations: [{ document: "K.S. Puttaswamy v. Union of India" }],
    },
  },
  {
    id: "privacy",
    question: "How did privacy become a fundamental right?",
    shortLabel: "How privacy became a right",
    answer: {
      answer:
        "It was argued in dissent, doubted for decades, and finally affirmed by a nine-judge bench in 2017. Kharak Singh's majority rejected privacy in 1962; Subba Rao J's dissent recognised it. Gobind (1975) accepted a limited notion of privacy subject to compelling State interest, while the earlier MP Sharma (1954) view remained a barrier. Puttaswamy (2017) resolved the conflict and overruled the contrary holdings.",
      historical_context:
        "MP Sharma (1954) had held that search and seizure did not raise a privacy right under the Constitution. Kharak Singh (1962) rejected privacy as part of Article 21, over a dissent. Gobind v. State of Madhya Pradesh (1975) treated privacy as a protected interest subject to restriction. In Puttaswamy (2017), the nine-judge bench held privacy to be an intrinsic part of Part III, especially Article 21, and overruled the earlier contrary positions.",
      milestones: [
        {
          year: 1962,
          case: "Kharak Singh",
          relevance: "Privacy rejected by the majority, recognised in dissent.",
        },
        {
          year: 2017,
          case: "Puttaswamy",
          relevance: "Privacy affirmed unanimously as a fundamental right.",
        },
      ],
      connections: [
        {
          from: "Kharak Singh",
          to: "Puttaswamy",
          relationship: "Rejected holding overruled",
        },
        {
          from: "Maneka Gandhi",
          to: "Puttaswamy",
          relationship: "Fair-procedure framework made privacy possible",
        },
      ],
      judicial_disagreements: [
        "For fifty-five years the Court was divided, and sometimes internally inconsistent, on whether privacy was constitutional at all.",
      ],
      unsettled_questions: [
        "How privacy will be balanced against national security and welfare administration.",
        "What the right requires in the design of data-collection systems.",
      ],
      citations: [
        { document: "Kharak Singh v. State of Uttar Pradesh" },
        { document: "K.S. Puttaswamy v. Union of India" },
      ],
    },
  },
  {
    id: "unsettled",
    question: "What parts of this interpretation are still unsettled?",
    shortLabel: "What remains unsettled",
    answer: {
      answer:
        "The broad commitment is settled: Article 21 protects dignity, fair procedure, privacy and more. The hard questions are about application: how strict proportionality review should be, how far positive duties go, and how privacy applies to systems of identity, surveillance and data collection.",
      historical_context:
        "After Maneka Gandhi (1978) and Puttaswamy (2017), the Court's work moved from recognising rights to applying them. That application produces the disagreements, and the opinions often differ more in method than in result.",
      milestones: [
        { year: 1978, case: "Maneka Gandhi", relevance: "The framework still in use." },
        { year: 2017, case: "Puttaswamy", relevance: "The privacy framework still being applied." },
        { year: 2026, case: "The interpretation continues", relevance: "The open chapter." },
      ],
      connections: [
        {
          from: "Maneka Gandhi",
          to: "Puttaswamy",
          relationship: "Framework extended",
        },
      ],
      judicial_disagreements: [
        "How much deference courts should give the legislature and executive when applying proportionality.",
        "Whether Article 21 creates positive obligations (for example environmental or health-related duties) and how far they reach.",
        "How to reconcile privacy with identity systems, welfare delivery and criminal investigation.",
      ],
      unsettled_questions: [
        "The consolidation of Puttaswamy's several proportionality formulations.",
        "The treatment of digital surveillance and data protection.",
        "The interaction of Article 21 with other constitutional provisions in emergency and security contexts.",
      ],
      citations: [
        { document: "Maneka Gandhi v. Union of India" },
        { document: "K.S. Puttaswamy v. Union of India" },
      ],
    },
  },
];
