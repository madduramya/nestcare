export class LogisticRegression {
  w: Float64Array; // weights
  b: number; // bias
  lr: number; // learning rate
  l2: number; // L2 regularization strength
  epochs: number;

  constructor(dim: number, lr = 0.5, l2 = 1e-4, epochs = 200) {
    this.w = new Float64Array(dim);
    this.b = 0;
    this.lr = lr;
    this.l2 = l2;
    this.epochs = epochs;
  }

  private sigmoid(z: number) {
    return 1 / (1 + Math.exp(-z));
  }

  private dot(a: Float64Array, b: Float64Array) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  fit(X: Float64Array[], y: number[]) {
    const n = X.length;
    const d = this.w.length;
    for (let epoch = 0; epoch < this.epochs; epoch++) {
      let dw = new Float64Array(d);
      let db = 0;
      for (let i = 0; i < n; i++) {
        const xi = X[i];
        const yi = y[i];
        const z = this.dot(this.w, xi) + this.b;
        const p = this.sigmoid(z);
        const diff = p - yi;
        for (let j = 0; j < d; j++) {
          dw[j] += diff * xi[j];
        }
        db += diff;
      }
      // L2 reg
      for (let j = 0; j < d; j++) {
        dw[j] = dw[j] / n + this.l2 * this.w[j];
      }
      db = db / n;
      // gradient step
      for (let j = 0; j < d; j++) this.w[j] -= this.lr * dw[j];
      this.b -= this.lr * db;
    }
  }

  predictProba(x: Float64Array) {
    const z = this.b + this.dot(this.w, x);
    return this.sigmoid(z);
  }
}

//
