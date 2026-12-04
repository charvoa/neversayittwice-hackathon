#!/usr/bin/env node
// Record a command's terminal output with its timing, off-screen, as an asciicast v2 file (asciinema's format).
//   node eval/cast.mjs <out.cast> <cols> <rows> -- <command> [args…]
// The command's stdout is a pipe, so it learns the width from COLUMNS. Harness only.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const [file, cols, rows, sep, cmd, ...args] = process.argv.slice(2);
if (!file || sep !== '--' || !cmd) { console.error('usage: node eval/cast.mjs <out.cast> <cols> <rows> -- <command> [args…]'); process.exit(2); }
const fd = fs.openSync(file, 'w');
fs.writeSync(fd, JSON.stringify({ version: 2, width: Number(cols), height: Number(rows), timestamp: Math.floor(Date.now() / 1000) }) + '\n');
const t0 = process.hrtime.bigint();
const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, COLUMNS: cols, LINES: rows } });
child.stdout.setEncoding('utf8');
child.stdout.on('data', (d) => fs.writeSync(fd, JSON.stringify([Number(process.hrtime.bigint() - t0) / 1e9, 'o', d]) + '\n'));
child.on('close', (code) => { fs.closeSync(fd); process.exit(code || 0); });
