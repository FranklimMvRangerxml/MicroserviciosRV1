// worker.js
import { parentPort } from 'worker_threads';

parentPort.on('message', (task) => {
  const result = heavy(task);
  parentPort.postMessage(result);
});

// Simula trabajo pesado
function heavy(num) {
  let x = 0;
  for (let i = 0; i < num; i++) x += i;
  return x;
}
