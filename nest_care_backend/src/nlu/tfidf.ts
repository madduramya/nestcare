export type LabeledText = { label: string; text: string };

//drops common stop words and punctuation, returns array of tokens
//this is a simple tokenizer, not meant for complex languages or edge cases
const STOP = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "to",
  "in",
  "for",
  "of",
  "on",
  "is",
  "are",
  "am",
  "be",
  "do",
  "you",
  "me",
  "my",
  "your",
  "please",
  "any",
  "near",
  "nearby",
  "with",
  "at",
  "by",
  "it",
  "this",
  "that",
  "i",
  "can",
  "give",
  "show",
  "list",
  "find",
  "need",
  "want",
]);

export function tokenize(text: string) {
  // Converts text to lowercase, removes punctuation, splits into words
  // and filters out stop words and short words
  // Returns an array of tokens
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .match(/[a-z0-9]+/g) || []
  ).filter((w) => !STOP.has(w) && w.length > 1);
}

export class TfIdfVectorizer {
  // A simple TF-IDF vectorizer
  // Builds a vocabulary from the training texts and computes IDF values
  // Provides a method to vectorize new texts based on the built vocabulary
  vocab: Map<string, number> = new Map(); // term -> index
  idf: Float64Array = new Float64Array(0);
  built = false;

  build(texts: string[]) {
    // Builds the vocabulary and IDF values from the provided texts
    const docs = texts.map(tokenize);
    const df = new Map<string, number>();
    for (const tokens of docs) {
      const seen = new Set(tokens);
      for (const t of seen) df.set(t, (df.get(t) || 0) + 1);
    }
    const terms = Array.from(df.keys());
    this.vocab = new Map(terms.map((t, i) => [t, i]));
    const N = texts.length;
    this.idf = new Float64Array(terms.length);
    terms.forEach((t, i) => {
      const d = df.get(t) || 0;
      this.idf[i] = Math.log((N + 1) / (d + 1)) + 1;
    });
    this.built = true;
  }

  vectorize(text: string): Float64Array {
    if (!this.built) throw new Error("Vectorizer not built");
    const tokens = tokenize(text);
    const counts = new Map<number, number>();
    for (const t of tokens) {
      const idx = this.vocab.get(t);
      if (idx !== undefined) counts.set(idx, (counts.get(idx) || 0) + 1);
    }
    const len = tokens.length || 1;
    const v = new Float64Array(this.idf.length);
    counts.forEach((c, idx) => {
      const tf = c / len;
      v[idx] = tf * this.idf[idx];
    });
    // L2 normalize
    let norm = 0;
    for (let i = 0; i < v.length; i++) norm += v[i] * v[i];
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < v.length; i++) v[i] /= norm;
    return v;
  }
}
