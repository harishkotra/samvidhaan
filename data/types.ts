export type MilestoneKind =
  | "judgment"
  | "constitutional-text"
  | "amendment"
  | "open-chapter";

export type SourceLink = {
  label: string;
  publisher: string;
  url: string;
  documentId?: string;
};

export type Milestone = {
  slug: string;
  year: number;
  dateLabel: string;
  kind: MilestoneKind;
  caseName: string;
  citation?: string;
  court: string;
  headline: string;
  summary: string;
  whyItMatters: string;
  background: string[];
  questions: string[];
  holdings: string[];
  opinions: string[];
  changed: string;
  laterTreatment: string;
  documentIds: string[];
  /** Short constitutional ideas this milestone touches, used by the atlas. */
  themes?: string[];
  sources: SourceLink[];
  status?: "published" | "open";
};

export type Article = {
  slug: string;
  number: string;
  title: string;
  part: string;
  text: string;
  textNote: string;
  span: string;
  intro: string;
  milestones: Milestone[];
  suggestedQuestions: string[];
};

export type DocumentCategory =
  | "constitution"
  | "debate"
  | "judgment"
  | "summary"
  | "commentary";

export type DocumentRecord = {
  id: string;
  title: string;
  shortTitle: string;
  institution: string;
  category: DocumentCategory;
  dateLabel: string;
  sourceUrl: string;
  /** Served copy of the original PDF, when one is in public/sources. */
  localPdf?: string;
  alternateUrl?: string;
  alternateLabel?: string;
  licenceNote: string;
  /** Page numbers are only listed when checked against the source. */
  pages?: string;
  /** Paragraph numbers that have been checked against the source text. */
  verifiedParagraphs: string[];
  extractedTextPath?: string;
  available: boolean;
  note: string;
};
