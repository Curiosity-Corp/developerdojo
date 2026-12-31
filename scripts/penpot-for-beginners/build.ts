/**
 * Builds the practice file and the pictures for the lesson "Penpot for beginners".
 *
 *   node scripts/penpot-for-beginners/build.ts
 *
 * Writes, under public/examples/penpot-for-beginners/:
 *   - penpot-for-beginners.penpot: the finished login and dashboard screens, with three main components
 *     and two prototype flows;
 *   - login.svg, dashboard.svg, dashboard-empty.svg: the same boards as pictures;
 *   - workspace.svg: a simplified drawing of the Penpot workspace (not a screenshot).
 *
 * The boards are described once (BOARDS) and drawn twice, so the pictures and the file cannot differ.
 * TrailMug is fictional and every number is an invented example. The same input gives the same bytes;
 * tests/penpot-for-beginners.test.ts fails if the outputs are stale.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as penpot from '@penpot/library';
import { readZip, writeZip } from '../ux-pathway/zip.ts';

const OUT_DIR = fileURLToPath(new URL('../../public/examples/penpot-for-beginners/', import.meta.url));
const FIXED_TIMESTAMP = '2026-12-31T00:00:00Z';

export const COLOURS = { green: '#1f5c4a', text: '#1a1a1a', muted: '#505050', border: '#6b7280', line: '#d5dad8', page: '#f5f7f6', card: '#ffffff', error: '#a4161a', tint: '#e3eeea' } as const;
const C = COLOURS;

interface Rect { kind: 'rect'; name: string; x: number; y: number; w: number; h: number; fill: string; stroke?: string; strokeWidth?: number; r?: number }
interface Text { kind: 'text'; name: string; x: number; y: number; w: number; text: string; size: number; bold?: boolean; color?: string; align?: 'left' | 'center' }
interface Part { kind: 'part'; name: string; x: number; y: number; w: number; h: number; fill: string; stroke?: string; strokeWidth?: number; r?: number; children: (Rect | Text)[]; to?: string; component?: { path: string; name: string } }
type Item = Rect | Text | Part;
interface Board { key: string; page: 'login' | 'dashboard'; name: string; x: number; w: number; h: number; fill: string; items: Item[] }

const text = (name: string, x: number, y: number, w: number, value: string, size: number, extra: Partial<Text> = {}): Text => ({ kind: 'text', name, x, y, w, text: value, size, ...extra });

const field = (name: string, y: number, value: string, options: { error?: boolean; main?: boolean } = {}): Part => ({
  kind: 'part', name, x: 24, y, w: 342, h: 48, fill: C.card, stroke: options.error ? C.error : C.border, strokeWidth: options.error ? 3 : 2, r: 8,
  children: [text('Value', 16, 13, 310, value, 16)],
  ...(options.main ? { component: { path: 'Field', name: 'Text' } } : {}),
});

const signIn = (y: number, main: boolean): Part => ({
  kind: 'part', name: 'Sign in button', x: 24, y, w: 342, h: 48, fill: C.green, r: 8, to: 'home',
  children: [text('Label', 16, 13, 310, 'Sign in', 16, { bold: true, color: C.card, align: 'center' })],
  ...(main ? { component: { path: 'Button', name: 'Primary' } } : {}),
});

const MENU = ['Overview', 'Returns', 'Reports', 'Settings'] as const;
const menu = (current: (typeof MENU)[number]): Item[] => [
  { kind: 'rect', name: 'Side menu', x: 0, y: 0, w: 240, h: 900, fill: C.card, stroke: C.line, strokeWidth: 1 },
  text('Product name', 32, 36, 180, 'TrailMug', 24, { bold: true, color: C.green }),
  ...MENU.map((label, i): Part => ({
    kind: 'part', name: 'Menu: ' + label, x: 16, y: 104 + i * 56, w: 208, h: 48, fill: label === current ? C.tint : C.card, r: 8,
    ...(label === 'Reports' && current !== 'Reports' ? { to: 'reports' } : {}),
    ...(label === 'Overview' && current !== 'Overview' ? { to: 'dashboard' } : {}),
    children: [text('Label', 16, 12, 176, label, 18, { bold: label === current })],
  })),
];

const card = (index: number, label: string, value: string, options: { warning?: boolean; main?: boolean } = {}): Part => ({
  kind: 'part', name: 'Card: ' + label, x: 288 + index * 368, y: 168, w: 336, h: 160, fill: C.card, stroke: options.warning ? C.error : C.line, strokeWidth: options.warning ? 3 : 1, r: 12,
  children: [
    text('Label', 24, 24, 288, label, 20, { color: C.muted }),
    text('Number', 24, 60, 100, value, 52, { bold: true }),
    ...(options.warning ? [text('Warning', 100, 86, 212, '! Needs a look', 20, { bold: true, color: C.error })] : []),
  ],
  ...(options.main ? { component: { path: 'Card', name: 'Number' } } : {}),
});

const heading = (title: string): Item[] => [
  text('Heading', 288, 48, 800, title, 36, { bold: true }),
  text('Café name', 288, 102, 800, 'Example Café', 20, { color: C.muted }),
];

const ROWS = [['16:40', 'Large cup', 'On time'], ['16:15', 'Small cup', 'Late'], ['15:50', 'Large cup', 'On time'], ['15:20', 'Small cup', 'On time']] as const;
const COLUMNS = [320, 640, 1000] as const;
const table: Item[] = [
  { kind: 'rect', name: 'Table', x: 288, y: 376, w: 1072, h: 408, fill: C.card, stroke: C.line, strokeWidth: 1, r: 12 },
  text('Table title', 320, 400, 600, 'Latest returns', 24, { bold: true }),
  ...['Time', 'Cup', 'Status'].map((label, i) => text('Column: ' + label, COLUMNS[i] ?? 0, 456, 280, label, 18, { bold: true, color: C.muted })),
  ...ROWS.flatMap((row, r): Item[] => [
    { kind: 'rect', name: 'Divider', x: 320, y: 492 + r * 68, w: 1008, h: 1, fill: C.line },
    ...row.map((cell, i) => text('Cell', COLUMNS[i] ?? 0, 512 + r * 68, 300, cell === 'Late' ? '! Late' : cell, 20, cell === 'Late' ? { bold: true, color: C.error } : {})),
  ]),
];

export const BOARDS: readonly Board[] = [
  {
    key: 'login', page: 'login', name: 'Login', x: 0, w: 390, h: 844, fill: C.card,
    items: [
      text('Heading', 24, 120, 342, 'Sign in', 28, { bold: true }),
      text('Email label', 24, 192, 342, 'Email', 16, { bold: true }), field('Email field', 220, 'name@example.com', { main: true }),
      text('Password label', 24, 292, 342, 'Password', 16, { bold: true }), field('Password field', 320, '••••••••'),
      signIn(400, true),
      text('Forgot password', 24, 472, 342, 'Forgot your password?', 16, { color: C.green, align: 'center' }),
    ],
  },
  {
    key: 'login-error', page: 'login', name: 'Login: wrong password', x: 510, w: 390, h: 844, fill: C.card,
    items: [
      text('Heading', 24, 120, 342, 'Sign in', 28, { bold: true }),
      text('Email label', 24, 192, 342, 'Email', 16, { bold: true }), field('Email field', 220, 'name@example.com'),
      text('Password label', 24, 292, 342, 'Password', 16, { bold: true }),
      text('Error message', 24, 318, 342, '! Email or password is wrong. Try again.', 16, { bold: true, color: C.error }),
      field('Password field', 348, '', { error: true }),
      signIn(428, false),
      text('Forgot password', 24, 500, 342, 'Forgot your password?', 16, { color: C.green, align: 'center' }),
    ],
  },
  { key: 'home', page: 'login', name: 'Home', x: 1020, w: 390, h: 844, fill: C.card, items: [text('Heading', 24, 120, 342, 'Welcome back', 28, { bold: true })] },
  { key: 'dashboard', page: 'dashboard', name: 'Dashboard', x: 0, w: 1440, h: 900, fill: C.page, items: [...menu('Overview'), ...heading('Today'), card(0, 'Cups late', '2', { warning: true }), card(1, 'Cups returned', '14', { main: true }), card(2, 'Cups out', '30'), ...table] },
  {
    key: 'dashboard-empty', page: 'dashboard', name: 'Dashboard: no returns yet', x: 1560, w: 1440, h: 900, fill: C.page,
    items: [
      ...menu('Overview'), ...heading('Today'), card(0, 'Cups late', '0'), card(1, 'Cups returned', '0'), card(2, 'Cups out', '0'),
      { kind: 'rect', name: 'Empty area', x: 288, y: 376, w: 1072, h: 408, fill: C.card, stroke: C.line, strokeWidth: 1, r: 12 },
      text('Empty message', 320, 532, 1008, 'No cups returned yet.', 28, { bold: true, align: 'center' }),
      text('Empty help', 320, 580, 1008, 'The first one will show here.', 22, { color: C.muted, align: 'center' }),
    ],
  },
  { key: 'reports', page: 'dashboard', name: 'Reports', x: 3120, w: 1440, h: 900, fill: C.page, items: [...menu('Reports'), ...heading('Reports')] },
];

/* ---------- Penpot file ---------- */

/** A UUID derived from a stable key (version and variant bits set as for UUIDv8). */
function id(key: string): string {
  const hex = createHash('sha256').update('penpot-for-beginners/' + key).digest('hex').slice(0, 32).split('');
  hex[12] = '8';
  hex[16] = ((Number.parseInt(hex[16] ?? '0', 16) & 0x3) | 0x8).toString(16);
  const h = hex.join('');
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
}

const fills = (color: string) => [{ fillColor: color, fillOpacity: 1 }];
const strokes = (item: Rect | Part) => (item.stroke ? [{ strokeColor: item.stroke, strokeOpacity: 1, strokeWidth: item.strokeWidth ?? 1, strokeAlignment: 'inner', strokeStyle: 'solid' }] : []);
const radius = (item: Rect | Part) => ({ r1: item.r ?? 0, r2: item.r ?? 0, r3: item.r ?? 0, r4: item.r ?? 0 });

type Ctx = ReturnType<typeof penpot.createBuildContext>;

function draw(ctx: Ctx, item: Item, key: string, dx: number, dy: number): void {
  const x = dx + item.x;
  const y = dy + item.y;
  if (item.kind === 'rect') {
    ctx.addRect({ id: id(key), name: item.name, x, y, width: item.w, height: item.h, fills: fills(item.fill), strokes: strokes(item), ...radius(item) });
  } else if (item.kind === 'text') {
    if (!item.text) return;
    const run = { fontFamily: 'sourcesanspro', fontId: 'sourcesanspro', fontVariantId: item.bold ? 'bold' : 'regular', fontSize: String(item.size), fontWeight: item.bold ? '700' : '400', fontStyle: 'normal', lineHeight: '1.3', textDecoration: 'none', fills: fills(item.color ?? C.text) };
    ctx.addText({
      id: id(key), name: item.name, x, y, width: item.w, height: Math.ceil(item.size * 1.3), growType: 'auto-height',
      content: { type: 'root', children: [{ type: 'paragraph-set', children: [{ type: 'paragraph', lineHeight: '1.3', textAlign: item.align ?? 'left', children: [{ text: item.text, ...run }] }] }] },
    });
  } else {
    const interactions = item.to ? [{ eventType: 'click', actionType: 'navigate', destination: id('board/' + item.to), preserveScroll: false }] : [];
    ctx.addBoard({ id: id(key), name: item.name, hideInViewer: true, x, y, width: item.w, height: item.h, fills: fills(item.fill), strokes: strokes(item), ...radius(item), interactions });
    item.children.forEach((child, i) => draw(ctx, child, key + '/' + i, x, y));
    ctx.closeBoard();
    if (item.component) ctx.addComponent({ componentId: id('component/' + item.component.path + '/' + item.component.name), name: item.component.name, path: item.component.path, frameId: id(key) });
  }
}

const PAGES = [
  { key: 'login', name: '1. Login', flow: 'Sign in', start: 'login' },
  { key: 'dashboard', name: '2. Dashboard', flow: 'Check today', start: 'dashboard' },
] as const;

/** @penpot/library has no call for flows, so they are added to the page JSON. Timestamps are fixed so a rebuild changes no bytes. */
function finish(bytes: Uint8Array): Uint8Array {
  let flows = 0;
  const entries = readZip(bytes).map((entry) => {
    if (!entry.name.endsWith('.json')) return entry;
    const json = JSON.parse(new TextDecoder().decode(entry.data), (key, value: unknown) => ((key === 'modifiedAt' || key === 'createdAt') && typeof value === 'string' ? FIXED_TIMESTAMP : value)) as Record<string, unknown>;
    const page = PAGES.find((item) => entry.name.endsWith('/pages/' + id('page/' + item.key) + '.json'));
    if (page) {
      const flow = id('flow/' + page.key);
      json['flows'] = { [flow]: { id: flow, name: page.flow, startingFrame: id('board/' + page.start) } };
      flows += 1;
    }
    return { name: entry.name, data: new TextEncoder().encode(JSON.stringify(json)) };
  });
  if (flows !== PAGES.length) throw new Error('Expected ' + PAGES.length + ' page files in the export, found ' + flows);
  return writeZip(entries);
}

export async function buildPenpot(): Promise<Uint8Array> {
  const ctx = penpot.createBuildContext();
  ctx.addFile({ id: id('file'), name: 'Penpot for beginners: finished screens' });
  for (const page of PAGES) {
    ctx.addPage({ id: id('page/' + page.key), name: page.name });
    for (const board of BOARDS.filter((item) => item.page === page.key)) {
      ctx.addBoard({ id: id('board/' + board.key), name: board.name, x: board.x, y: 0, width: board.w, height: board.h, fills: fills(board.fill) });
      board.items.forEach((item, i) => draw(ctx, item, 'board/' + board.key + '/' + i, board.x, 0));
      ctx.closeBoard();
    }
    ctx.closePage();
  }
  ctx.closeFile();
  return finish(await penpot.exportAsBytes(ctx));
}

/* ---------- Pictures ---------- */

const escape = (value: string): string => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = 'font-family="\'Source Sans 3\', \'Source Sans Pro\', Arial, sans-serif"';

function svgItem(item: Item, dx = 0, dy = 0): string {
  const x = dx + item.x;
  const y = dy + item.y;
  if (item.kind === 'text') {
    if (!item.text) return '';
    const centre = item.align === 'center';
    return `<text x="${centre ? x + item.w / 2 : x}" y="${Math.round(y + item.size * 1.0)}" font-size="${item.size}"${item.bold ? ' font-weight="700"' : ''} fill="${item.color ?? C.text}"${centre ? ' text-anchor="middle"' : ''}>${escape(item.text)}</text>`;
  }
  const half = item.stroke ? (item.strokeWidth ?? 1) / 2 : 0;
  const box = `<rect x="${x + half}" y="${y + half}" width="${item.w - half * 2}" height="${item.h - half * 2}" rx="${item.r ?? 0}" fill="${item.fill}"${item.stroke ? ` stroke="${item.stroke}" stroke-width="${item.strokeWidth ?? 1}"` : ''}/>`;
  return item.kind === 'part' ? box + item.children.map((child) => svgItem(child, x, y)).join('') : box;
}

const boardNamed = (key: string): Board => {
  const board = BOARDS.find((item) => item.key === key);
  if (!board) throw new Error('No board ' + key);
  return board;
};
const svgFile = (width: number, height: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" ${FONT}>${body}</svg>\n`;
const svgBoard = (key: string, x: number, y: number, crop?: number): string => {
  const board = boardNamed(key);
  return `<rect x="${x}" y="${y}" width="${board.w}" height="${crop ?? board.h}" fill="${board.fill}" stroke="${C.border}"/>` + board.items.map((item) => svgItem(item, x, y)).join('');
};

function loginPicture(): string {
  const crop = 560;
  const label = (x: number, value: string) => `<text x="${x}" y="40" font-size="20" font-weight="700" fill="${C.text}">${value}</text>`;
  return svgFile(1010, 650, `<rect width="1010" height="650" fill="${C.page}"/>` + label(40, 'Login') + label(580, 'Home') + svgBoard('login', 40, 56, crop) + svgBoard('home', 580, 56, crop)
    + `<path d="M406 480H500V336H566" fill="none" stroke="${C.text}" stroke-width="4"/><path d="M562 325l18 11-18 11z" fill="${C.text}"/>`
    + `<rect x="446" y="386" width="108" height="56" rx="8" fill="${C.text}"/><text x="500" y="409" font-size="17" font-weight="700" fill="${C.card}" text-anchor="middle">On click</text><text x="500" y="431" font-size="17" fill="${C.card}" text-anchor="middle">Navigate to</text>`);
}

function workspacePicture(): string {
  const area = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${C.border}"/>`;
  const say = (x: number, y: number, value: string, size = 20, bold = false) => `<text x="${x}" y="${y}" font-size="${size}"${bold ? ' font-weight="700"' : ''} fill="${C.text}">${value}</text>`;
  const badge = (x: number, y: number, value: number) => `<circle cx="${x}" cy="${y}" r="17" fill="${C.green}"/><text x="${x}" y="${y + 7}" font-size="20" font-weight="700" fill="${C.card}" text-anchor="middle">${value}</text>`;
  return svgFile(1000, 620, area(0, 0, 1000, 620, C.page) + area(0, 0, 220, 620, C.card) + area(760, 0, 240, 620, C.card)
    + badge(32, 40, 1) + say(60, 47, 'Layers, Assets', 20, true) + ['Login', '   Heading', '   Email field', '   Password field', '   Sign in button'].map((name, i) => say(name.startsWith(' ') ? 52 : 24, 100 + i * 36, name.trim(), 18)).join('')
    + area(330, 20, 320, 48, C.card) + badge(356, 44, 2) + say(384, 51, 'Toolbar: board, shapes, text', 18)
    + badge(254, 580, 3) + say(282, 587, 'Viewport: you draw here')
    + say(385, 118, 'Login (a board)', 18, true) + area(385, 130, 210, 400, C.card) + say(405, 190, 'Sign in', 24, true) + area(405, 220, 170, 34, C.card) + area(405, 274, 170, 34, C.card) + `<rect x="405" y="334" width="170" height="34" rx="6" fill="${C.green}"/>`
    + badge(792, 40, 4) + say(820, 47, 'Play: View mode', 18) + badge(792, 100, 5) + say(820, 107, 'Right sidebar', 20, true) + ['Design', 'Prototype', 'Inspect'].map((name, i) => area(776, 136 + i * 52, 208, 44, i === 0 ? C.tint : C.card) + say(792, 165 + i * 52, name, 18, i === 0)).join('')
    + say(784, 328, 'Width 390', 18) + say(784, 364, 'Height 844', 18) + say(784, 400, 'Fill white', 18));
}

export function buildPictures(): Record<string, string> {
  return {
    'workspace.svg': workspacePicture(),
    'login.svg': loginPicture(),
    'dashboard.svg': svgFile(1440, 900, svgBoard('dashboard', 0, 0)),
    'dashboard-empty.svg': svgFile(1440, 900, svgBoard('dashboard-empty', 0, 0)),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_DIR + 'penpot-for-beginners.penpot', await buildPenpot());
  for (const [name, content] of Object.entries(buildPictures())) writeFileSync(OUT_DIR + name, content);
  console.log('Wrote the practice file and pictures to ' + OUT_DIR);
}
