// Usage: npm run decode -- ZOO1...
import { decodeShareCode } from '../src/share/code.ts';

const code = process.argv.slice(2).join('');
try {
  console.log(await decodeShareCode(code));
} catch (error) {
  console.error(`Der Code ist unvollständig oder beschädigt: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
