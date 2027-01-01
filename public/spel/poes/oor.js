// Microphone reader of the game "Pratende poes": hands the samples to the page in small blocks. Nothing is kept or sent anywhere.
class Oor extends AudioWorkletProcessor {
  constructor() { super(); this.blok = new Float32Array(1024); this.n = 0; }
  process(inputs) {
    const x = inputs[0] && inputs[0][0];
    if (x) for (let i = 0; i < x.length; i++) {
      this.blok[this.n++] = x[i];
      if (this.n === 1024) { this.port.postMessage(this.blok); this.blok = new Float32Array(1024); this.n = 0; }
    }
    return true;
  }
}
registerProcessor('poes-oor', Oor);
