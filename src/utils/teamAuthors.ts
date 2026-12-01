// Links lab members in a paper's author list to their team pages.
// Author lists look like "Fadida, Y., Ozer, T., Ben Ezra, T., ... & Lehahn, Y.".

/** Bylines that don't follow from the team-page name. Keep in step with TEAM_NAME_ALIASES in scripts/generate-word-cloud.mjs. */
const BYLINE_SURNAMES: Record<string, string> = {
  'Maya Bloch': 'Bloch Haimson',
};

interface TeamMember {
  surname: string;
  initial: string;
  href: string;
}

export interface AuthorSegment {
  text: string;
  href?: string;
}

const teamPages = import.meta.glob('/src/pages/team/*.md', { eager: true }) as Record<string, { frontmatter: { title?: string } }>;

const teamMembers: TeamMember[] = Object.entries(teamPages).flatMap(([path, page]) => {
  const name = page.frontmatter.title?.replace(/^(Prof\.|Dr\.)\s+/i, '').trim();
  if (!name) return [];
  const words = name.split(/\s+/);
  const slug = path.split('/').pop()!.replace(/\.md$/, '');
  return [{
    surname: BYLINE_SURNAMES[name] ?? words[words.length - 1],
    initial: words[0][0].toUpperCase(),
    href: `/team/${slug}/`,
  }];
});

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
