// pool.js
import { Worker } from 'worker_threads';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ThreadPool {
  constructor(size) {
    this.size = size;
    this.workers = [];
    this.queue = [];

    for (let i = 0; i < size; i++) {
      this.workers.push(this.createWorker());
    }

    console.log(`✅ ThreadPool iniciado con ${size} workers`);
  }

  createWorker() {
    const workerPath = path.join(__dirname, "worker.js");

    const worker = new Worker(workerPath, {
      type: "module",
    });

    worker.busy = false;

    worker.on("message", (result) => {
      worker.busy = false;
      worker.resolve(result);

      if (this.queue.length > 0) {
        const { task, resolve, reject } = this.queue.shift();
        this.runTaskOnWorker(worker, task, resolve, reject);
      }
    });

    return worker;
  }

  runTaskOnWorker(worker, task, resolve, reject) {
    worker.busy = true;
    worker.resolve = resolve;
    worker.reject = reject;
    worker.postMessage(task);
  }

  run(task) {
    return new Promise((resolve, reject) => {
      const free = this.workers.find(w => !w.busy);

      if (free) {
        this.runTaskOnWorker(free, task, resolve, reject);
      } else {
        this.queue.push({ task, resolve, reject });
      }
    });
  }
}
