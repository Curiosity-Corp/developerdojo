import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOARDS, buildPenpot, buildPictures } from '../scripts/penpot-for-beginners/build.ts';

const DIR = 'public/examples/penpot-for-beginners/';
const LESSON = 'src/content/library/tracks/brand-website-and-mockups/06-penpot-for-beginners.md';

describe('Penpot for beginners: practice file and pictures', () => {
  it('has an up-to-date practice file (run node scripts/penpot-for-beginners/build.ts)', async () => {
    expect(Buffer.compare(Buffer.from(await buildPenpot()), readFileSync(DIR + 'penpot-for-beginners.penpot'))).toBe(0);
  });

  it('has up-to-date pictures, each used in the lesson with a text alternative', () => {
    const lesson = readFileSync(LESSON, 'utf8');
    for (const [name, content] of Object.entries(buildPictures())) {
      expect(readFileSync(DIR + name, 'utf8'), name).toBe(content);
      expect(lesson, name).toMatch(new RegExp('!\\[[^\\]]{40,}\\]\\(/examples/penpot-for-beginners/' + name.replace('.', '\\.') + '\\)'));
    }
  });

  it('only links to boards that exist, on the same page', () => {
    for (const board of BOARDS) {
      for (const item of board.items) {
        if (item.kind !== 'part' || !item.to) continue;
        expect(BOARDS.find((other) => other.key === item.to)?.page, board.key + ' to ' + item.to).toBe(board.page);
      }
    }
  });
});
