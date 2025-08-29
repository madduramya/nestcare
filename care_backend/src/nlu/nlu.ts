import * as fs from "fs";
import * as path from "path";
import { TfIdfVectorizer } from "./tfidf";
import { LogisticRegression } from "./logreg";

type Dataset = Record<string, string[]>; //

export class ServiceProviderNLU {
  // Natural Language Understanding for Service Provider Intent
  // This class uses TF-IDF vectorization and logistic regression to classify text as SERVICE_PROVIDER or OTHER based on training data.
  // It is designed to identify intents related to services.
  vectorizer = new TfIdfVectorizer();
  clf!: LogisticRegression; // classifier
  labels = ["OTHER", "SERVICE_PROVIDER"]; // binary

  threshold = 0.5; // probability cutoff for SERVICE_PROVIDER
  // This threshold can be adjusted based on performance needs

  constructor() {
    const dataPath = path.join(__dirname, "training_data.json"); // path to training data
    const dataset = JSON.parse(fs.readFileSync(dataPath, "utf-8")) as Dataset; // load training data
    const Xtexts: string[] = []; //
    const ybin: number[] = [];
    for (const [label, arr] of Object.entries(dataset)) {
      for (const text of arr) {
        Xtexts.push(text);
        ybin.push(label === "SERVICE_PROVIDER" ? 1 : 0); //
      }
    }
    this.vectorizer.build(Xtexts); //
    const X = Xtexts.map((t) => this.vectorizer.vectorize(t)); // vectorize texts
    // Initialize logistic regression classifier with dimensions based on vocabulary size
    // and fit it to the training data
    this.clf = new LogisticRegression(
      this.vectorizer.idf.length, //
      0.6,
      1e-4,
      250
    );
    this.clf.fit(X, ybin);
  }

  predict(text: string) {
    // Predicts if the text is SERVICE_PROVIDER or OTHER
    const x = this.vectorizer.vectorize(text);
    const p = this.clf.predictProba(x);
    const label = p >= this.threshold ? "SERVICE_PROVIDER" : "OTHER";
    return { label, prob: p };
  }
}
