import type { DocumentRecord } from "./types";

/**
 * The Article 21 context pack.
 *
 * A document is only marked `available: true` when its text has been placed in
 * data/corpus/<id>.txt by the ingestion pipeline. Nothing here claims a
 * paragraph number that has not been checked against the source.
 */
export const documents: DocumentRecord[] = [
  {
    id: "constitution-of-india",
    title: "The Constitution of India (2026 edition)",
    shortTitle: "Constitution",
    institution:
      "Government of India · Ministry of Law and Justice · Legislative Department",
    category: "constitution",
    dateLabel: "As on 10 September 2026",
    sourceUrl: "https://legislative.gov.in/constitution-of-india/",
    localPdf: "/sources/constitution-of-india.pdf",
    licenceNote: "Government of India publication.",
    verifiedParagraphs: ["Article 21"],
    available: true,
    note: "The complete 2026 edition is ingested: 402 pages, 861,929 characters, English body with a bilingual title page. Page and paragraph references are still withheld from answers until the edition's mapping is indexed.",
  },
  {
    id: "constituent-assembly-debates",
    title: "Constituent Assembly Debates on the draft article that became Article 21",
    shortTitle: "Constituent Assembly debates",
    institution: "Constituent Assembly of India · Parliament Digital Library",
    category: "debate",
    dateLabel: "December 1948",
    sourceUrl: "https://eparlib.sansad.in/",
    alternateUrl: "https://www.constitutionofindia.net/",
    alternateLabel: "Alternate CAD archive (CLPR)",
    licenceNote: "Parliament of India digital library.",
    verifiedParagraphs: [],
    available: false,
    note: "The debates were where the choice between 'due process' and 'procedure established by law' was argued. Exact excerpts are added only after page-level checking.",
  },
  {
    id: "gopalan-1950",
    title: "A.K. Gopalan v. State of Madras",
    shortTitle: "A.K. Gopalan",
    institution: "Supreme Court of India",
    category: "judgment",
    dateLabel: "1950",
    sourceUrl: "https://www.sci.gov.in/",
    localPdf: "/sources/gopalan-1950.pdf",
    licenceNote: "Judgment text: Supreme Court of India / eCourts.",
    verifiedParagraphs: [],
    available: true,
    note: "247-page Supreme Court Reports text ingested. OCR artifacts are present, so the document is used for context rather than verbatim quotation; paragraph references remain withheld.",
  },
  {
    id: "kharak-singh-1962",
    title: "Kharak Singh v. State of Uttar Pradesh",
    shortTitle: "Kharak Singh",
    institution: "Supreme Court of India",
    category: "judgment",
    dateLabel: "1962",
    sourceUrl: "https://www.sci.gov.in/",
    licenceNote: "Judgment text: Supreme Court of India / eCourts.",
    verifiedParagraphs: [],
    available: false,
    note: "Citation: AIR 1963 SC 1295. The majority and the minority opinion on privacy read very differently; both are needed for an honest account.",
  },
  {
    id: "maneka-gandhi-1978",
    title: "Maneka Gandhi v. Union of India",
    shortTitle: "Maneka Gandhi",
    institution: "Supreme Court of India",
    category: "judgment",
    dateLabel: "25 January 1978",
    sourceUrl: "https://api.sci.gov.in/jonew/judis/5154.pdf",
    localPdf: "/sources/maneka-gandhi-1978.pdf",
    licenceNote: "Judgment text: Supreme Court of India.",
    verifiedParagraphs: [],
    available: true,
    note: "154-page full text ingested. Page numbers vary between the printed report and the online PDF, so paragraph references are withheld until indexed.",
  },
  {
    id: "puttaswamy-2017",
    title: "K.S. Puttaswamy v. Union of India (privacy)",
    shortTitle: "Puttaswamy",
    institution: "Supreme Court of India",
    category: "judgment",
    dateLabel: "24 August 2017",
    sourceUrl:
      "https://www.sci.gov.in/view-pdf/?diary_no=350712012&type=j&order_date=2017-08-24&from=latest_judgements_order",
    localPdf: "/sources/puttaswamy-2017.pdf",
    licenceNote: "Judgment and summary: Supreme Court of India.",
    verifiedParagraphs: [],
    available: true,
    note: "Full 547-page text of the nine opinions is ingested. The Court's own summary remains the safest guide to which judge said what.",
  },
  {
    id: "subsequent-applications",
    title: "Subsequent applications of Article 21 and privacy principles",
    shortTitle: "Subsequent applications",
    institution: "Curated selection · Supreme Court of India",
    category: "commentary",
    dateLabel: "2018 – 2026",
    sourceUrl: "https://www.sci.gov.in/",
    licenceNote: "Judgment texts: Supreme Court of India.",
    verifiedParagraphs: [],
    available: false,
    note: "Deliberately empty until verified. Later judgments are added through the ingestion pipeline, never from memory.",
  },
];

export function getDocument(id: string): DocumentRecord | undefined {
  return documents.find((document) => document.id === id);
}
