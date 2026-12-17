import test from "node:test";
import assert from "node:assert/strict";
import { validateCitations } from "../lib/citations/validate.ts";
import type { DocumentRecord } from "../data/types.ts";
import type { RawCitation } from "../lib/savant/schema.ts";

const documents: DocumentRecord[] = [
  {
    id: "puttaswamy-2017",
    title: "K.S. Puttaswamy v. Union of India",
    shortTitle: "Puttaswamy",
    institution: "Supreme Court of India",
    category: "judgment",
    dateLabel: "24 August 2017",
    sourceUrl: "https://example.test/puttaswamy",
    licenceNote: "test",
    verifiedParagraphs: [],
    available: true,
    note: "test",
  },
  {
    id: "constitution-of-india",
    title: "The Constitution of India",
    shortTitle: "Constitution",
    institution: "Government of India",
    category: "constitution",
    dateLabel: "2026",
    sourceUrl: "https://example.test/constitution",
    licenceNote: "test",
    verifiedParagraphs: ["Article 21"],
    available: true,
    note: "test",
  },
];

const index = {
  "puttaswamy-2017": {
    pages: 547,
    paragraphs: { "24": [21, 291] },
  },
  "constitution-of-india": {
    pages: 402,
    paragraphs: { "Article 21": [5, 42] },
  },
};

function validate(citation: RawCitation) {
  return validateCitations([citation], documents, index)[0];
}

test("drops a source that is not in the corpus", () => {
  const result = validate({ document: "Imaginary Case About Nothing", paragraph: "1" });
  assert.equal(result.status, "dropped");
});

test("withholds a paragraph that is not indexed", () => {
  const result = validate({
    document: "K.S. Puttaswamy v. Union of India",
    paragraph: "999",
  });
  assert.equal(result.status, "document-only");
  assert.equal(result.paragraph, undefined);
  assert.match(result.note ?? "", /not verified/);
});

test("keeps an indexed paragraph with a matching page", () => {
  const result = validate({
    document: "K.S. Puttaswamy v. Union of India",
    paragraph: "24",
    page: 21,
  });
  assert.equal(result.status, "verified");
  assert.equal(result.paragraph, "24");
  assert.equal(result.page, 21);
});

test("withholds a page that does not match the indexed paragraph", () => {
  const result = validate({
    document: "K.S. Puttaswamy v. Union of India",
    paragraph: "24",
    page: 999,
  });
  assert.equal(result.status, "verified");
  assert.equal(result.paragraph, "24");
  assert.equal(result.page, undefined);
  assert.match(result.note ?? "", /does not match/);
});

test("canonicalises an Article reference", () => {
  const result = validate({
    document: "Constitution of India",
    paragraph: "Art. 21",
    page: 42,
  });
  assert.equal(result.status, "verified");
  assert.equal(result.paragraph, "Art. 21");
  assert.equal(result.page, 42);
});

test("withholds a page with no verified paragraph", () => {
  const result = validate({
    document: "K.S. Puttaswamy v. Union of India",
    page: 10,
  });
  assert.equal(result.status, "document-only");
  assert.equal(result.page, undefined);
});

test("matches a document named inside a longer citation string", () => {
  const result = validate({
    document:
      "Article 21, Constitution of India (constitutional text as supplied in the context pack)",
    paragraph: "Article 21",
  });
  assert.equal(result.documentId, "constitution-of-india");
  assert.equal(result.status, "verified");
});

test("deduplicates identical citations", () => {
  const citations: RawCitation[] = [
    { document: "K.S. Puttaswamy v. Union of India", paragraph: "24" },
    { document: "K.S. Puttaswamy v. Union of India", paragraph: "24" },
  ];
  assert.equal(validateCitations(citations, documents, index).length, 1);
});
