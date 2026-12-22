const start = Date.now();
let count = 0;

process.on('SIGINT', () => {
  count += 1;
  console.log(`SIGINT #${count} after ${Date.now() - start} ms`);
});

console.log('Press Ctrl-C once. Exits by itself in 15 s.');
setTimeout(() => process.exit(0), 15_000);
