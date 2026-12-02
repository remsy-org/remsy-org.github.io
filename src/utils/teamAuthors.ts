// Links lab members in a paper's author list: current members to their team pages,
// alumni (src/content/alumni.md) to their entry on the alumni page.
// Author lists look like "Fadida, Y., Ozer, T., Ben Ezra, T., ... & Lehahn, Y.".

// A name as it is matched in author lists: surname plus first initial.
interface Byline {
  surname: string;
  initial: string;
  href: string;
}

export interface AuthorSegment {
  text: string;
  href?: string;
}

const withoutTitle = (name: string) => name.replace(/^(Prof\.|Dr\.)\s+/i, '').trim();

/**
 * The names a person matches under: the one their name implies ("Prof. Yoav Lehahn" ->
 * Lehahn, Y.) and every name in their `bylines:` list ("Bloch Haimson, M."), for name changes.
 */
function bylinesOf(name: string, extra: unknown, href: string): Byline[] {
  const words = withoutTitle(name).split(/\s+/);
  const bylines: Byline[] = [{ surname: words[words.length - 1], initial: words[0][0].toUpperCase(), href }];
  for (const byline of Array.isArray(extra) ? extra : []) {
    const [surname, initials] = String(byline).split(/,\s*/);
    if (surname && initials) bylines.push({ surname: surname.trim(), initial: initials.trim()[0].toUpperCase(), href });
  }
  return bylines;
}

type TeamFrontmatter = { title?: string; bylines?: string[] };
const teamPages = import.meta.glob('/src/pages/team/*.md', { eager: true }) as Record<string, { frontmatter: TeamFrontmatter }>;

const currentMembers: Byline[] = Object.entries(teamPages).flatMap(([path, page]) =>
  page.frontmatter.title
    ? bylinesOf(page.frontmatter.title, page.frontmatter.bylines, `/team/${path.split('/').pop()!.replace(/\.md$/, '')}/`)
    : []
);

export interface Alumnus {
  name: string;
  position?: string;
  advisor?: string;
  photo?: string;
  bylines?: string[];
  /** Anchor of their entry on the alumni page, e.g. "patrick-gray". */
  id: string;
}

const alumniFile = import.meta.glob('/src/content/alumni.md', { eager: true }) as Record<string, { frontmatter: { alumni?: Omit<Alumnus, 'id'>[] } }>;

/** Former lab members, from src/content/alumni.md. */
export const alumni: Alumnus[] = (Object.values(alumniFile)[0]?.frontmatter.alumni ?? []).map((person) => ({
  ...person,
  id: withoutTitle(person.name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
}));

export const alumnusHref = (person: Alumnus) => `/team/alumni/#${person.id}`;

// Current members come first, so they win if an alumnus shares their byline.
const teamMembers: Byline[] = [
  ...currentMembers,
  ...alumni.flatMap((person) => bylinesOf(person.name, person.bylines, alumnusHref(person))),
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Splits an author list into plain text and linked lab members. A member matches on
 * surname plus first initial, so "Obeid, J-P." finds Jean Pierre Obeid.
 */
export function linkTeamAuthors(authors: string): AuthorSegment[] {
  if (!authors || teamMembers.length === 0) return [{ text: authors }];
  const pattern = new RegExp(
    teamMembers.map((m) => `(?<![\\p{L}-])${escape(m.surname)}, ${m.initial}[^,&]*`).join('|'),
    'gu',
  );

  const segments: AuthorSegment[] = [];
  let last = 0;
  for (const match of authors.matchAll(pattern)) {
    const member = teamMembers.find((m) => match[0].startsWith(`${m.surname}, ${m.initial}`))!;
    // Keep the comma after the initials outside the link.
    const text = match[0].replace(/,?\s*$/, '');
    if (match.index! > last) segments.push({ text: authors.slice(last, match.index) });
    segments.push({ text, href: member.href });
    last = match.index! + text.length;
  }
  if (last < authors.length) segments.push({ text: authors.slice(last) });
  return segments;
}
