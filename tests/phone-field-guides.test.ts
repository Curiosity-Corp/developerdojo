import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { commandsOf, FIELD_GUIDES, statusLabel, type FieldCommand } from '../src/data/phone-field-guides';

/**
 * Gates for the phone field guides (issue #133): every command is labelled, a "verified" label needs a
 * recorded run, and nothing private reaches the public text. Examples may only use reserved example
 * names (example.com) and the documentation address ranges (RFC 5737).
 */
const root = join(import.meta.dirname, '..');
const PUBLIC_FILES = [
  'src/data/phone-field-guides.ts',
  'src/components/FieldKata.astro',
  'src/components/FieldGuidePage.astro',
  'src/pages/katas/give-your-agent-a-phone.astro',
  'src/pages/katas/phone-command-center.astro',
  'src/content/library/give-your-ai-agent-a-phone.md',
  'src/content/library/your-phone-is-your-ai-command-center.md',
];

/** Internal names and shapes that must never appear on these public pages. */
const PRIVATE: RegExp[] = [
  /focuscell/i,
  /focuspass/i,
  /focusapiary/i,
  /git\.developerdojo/i,
  /svc\.cluster\.local/i,
  /\bziti\b/i,
  /hyperharness/i,
  /omlab/i,
  /\bbw (get|unlock)\b/i,
  /BEGIN [A-Z ]*PRIVATE KEY/,
  /\b[A-Za-z0-9._%+-]+@(?![A-Za-z0-9.-]*\bexample\.(?:com|org|net)\b)[A-Za-z0-9.-]+\.[a-z]{2,}\b/,
];

/** RFC 5737 documentation ranges and loopback are the only addresses allowed in examples. */
const ALLOWED_ADDRESS = /^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$|^127\.0\.0\.1$|^0\.0\.0\.0$/;
const ADDRESS = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
/** Host names in commands: only reserved example domains. */
const HOST = /\b(?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|cloud|lan|local|internal)\b/gi;
/** Public project hosts a command may fetch an open-source tool from (never a host of ours). */
const PUBLIC_SOURCE_HOSTS = new Set(['github.com']);
/** Katas per guide, matching the source PDFs plus our expansion (#133). */
const KATA_COUNT: Record<string, number> = { 'agent-phone': 8, 'phone-command-center': 7 };

const allCommands: FieldCommand[] = FIELD_GUIDES.flatMap((guide) => commandsOf(guide));

describe('phone field guides', () => {
  it('have their katas, each with a goal, steps, an expected result, a check and a safety rule', () => {
    for (const guide of FIELD_GUIDES) {
      expect(guide.katas, guide.id).toHaveLength(KATA_COUNT[guide.id] ?? -1);
      for (const kata of guide.katas) {
        expect(kata.goal.trim(), kata.id).not.toBe('');
        expect(kata.steps.length, kata.id).toBeGreaterThanOrEqual(2);
        expect(kata.expected.trim(), kata.id).not.toBe('');
        expect(kata.check.text.trim(), kata.id).not.toBe('');
        expect(kata.check.commands.length, `${kata.id} needs a check the reader runs`).toBeGreaterThan(0);
        expect(kata.safety.trim(), kata.id).not.toBe('');
      }
    }
  });

  it('give every command a unique id and a release channel', () => {
    const ids = allCommands.map((command) => command.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const command of allCommands) {
      expect(['stable', 'preview']).toContain(command.channel);
      expect(command.run.trim(), command.id).not.toBe('');
    }
  });

  it('show "Not verified" unless a complete run is recorded', () => {
    for (const command of allCommands) {
      if (!command.verified) {
        expect(statusLabel(command)).toBe('Not verified');
        continue;
      }
      const run = command.verified;
      expect(run.date, command.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const field of [run.host, run.device, run.result]) expect(field.trim(), command.id).not.toBe('');
      expect(statusLabel(command)).toContain(run.date);
    }
  });

  it('use only documentation addresses and example host names in commands', () => {
    for (const command of allCommands) {
      for (const address of command.run.match(ADDRESS) ?? []) {
        expect(ALLOWED_ADDRESS.test(address), `${command.id} uses ${address}`).toBe(true);
      }
      for (const host of command.run.match(HOST) ?? []) {
        const allowed = /(^|\.)example\.(com|org|net)$/i.test(host) || PUBLIC_SOURCE_HOSTS.has(host.toLowerCase());
        expect(allowed, `${command.id} names host ${host}`).toBe(true);
      }
    }
  });

  it('keep private names and secrets out of every public file', () => {
    for (const file of PUBLIC_FILES) {
      const text = readFileSync(join(root, file), 'utf8');
      for (const pattern of PRIVATE) expect(pattern.test(text), `${file} matches ${pattern}`).toBe(false);
      for (const address of text.match(ADDRESS) ?? []) {
        expect(ALLOWED_ADDRESS.test(address), `${file} has the address ${address}`).toBe(true);
      }
    }
  });

  it('label every command in the articles', () => {
    for (const file of PUBLIC_FILES.filter((name) => name.endsWith('.md'))) {
      const text = readFileSync(join(root, file), 'utf8');
      const blocks = [...text.matchAll(/(.*)\n\n```bash\n/g)];
      expect(blocks.length, file).toBeGreaterThan(0);
      for (const block of blocks) {
        expect(block[1] ?? '', `${file}: a bash block needs a status line above it`).toMatch(/^\*Not verified · (stable|preview) · /);
      }
    }
  });
});
