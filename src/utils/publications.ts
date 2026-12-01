export interface Publication {
  title: string;
  authors: string;
  journal: string;
  volume?: string;
  pages?: string;
  year: number;
  doi?: string;
  url?: string;
  pdf?: boolean;
  openAccess?: boolean;
  abstract?: string;
  keywords?: string[];
  featured?: boolean;
}

/** A paper's DOI without a link prefix; the doi field holds either "10.1029/..." or "https://doi.org/10.1029/...". */
export function bareDoi(doi: string): string {
  return doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
}

/** The https://doi.org/ link for a paper's doi field, whichever form it is written in. */
export function doiLink(doi: string): string {
  return `https://doi.org/${bareDoi(doi)}`;
}

interface PublicationFrontmatter {
  year?: string | number;
  date?: string;
  status?: string;
}

/**
 * The newest published papers first: by `date` ("2026-11-25") where a paper has one, otherwise
 * by year. Within a year, dated papers come before undated ones. Submitted papers are left out.
 */
export function latestPublished<T extends { frontmatter: PublicationFrontmatter }>(papers: T[], count = Infinity): T[] {
  const sortKey = (fm: PublicationFrontmatter) => String(fm.date || fm.year || '');
  return papers
    .filter((paper) => paper.frontmatter.status !== 'submitted')
    .sort((a, b) => sortKey(b.frontmatter).localeCompare(sortKey(a.frontmatter)))
    .slice(0, count);
}

export async function getFeaturedPublications(): Promise<Publication[]> {
  const publicationFiles = import.meta.glob('/src/pages/publications/*.md');
  const publications: Publication[] = [];

  for (const path in publicationFiles) {
    const file = await publicationFiles[path]() as any;
    const frontmatter = file.frontmatter;
    
    if (frontmatter && frontmatter.featured === true) {
      publications.push({
        title: frontmatter.title,
        authors: frontmatter.authors,
        journal: frontmatter.journal,
        volume: frontmatter.volume,
        pages: frontmatter.pages,
        year: frontmatter.year,
        doi: frontmatter.doi,
        url: frontmatter.url,
        pdf: frontmatter.pdf,
        openAccess: frontmatter.openAccess,
        abstract: frontmatter.abstract,
        keywords: frontmatter.keywords,
        featured: frontmatter.featured
      });
    }
  }

  // Sort by year (newest first)
  publications.sort((a, b) => b.year - a.year);
  
  return publications;
}

export async function getAllPublications(): Promise<Publication[]> {
  const publicationFiles = import.meta.glob('/src/pages/publications/*.md');
  const publications: Publication[] = [];

  for (const path in publicationFiles) {
    const file = await publicationFiles[path]() as any;
    const frontmatter = file.frontmatter;
    
    if (frontmatter) {
      publications.push({
        title: frontmatter.title,
        authors: frontmatter.authors,
        journal: frontmatter.journal,
        volume: frontmatter.volume,
        pages: frontmatter.pages,
        year: frontmatter.year,
        doi: frontmatter.doi,
        url: frontmatter.url,
        pdf: frontmatter.pdf,
        openAccess: frontmatter.openAccess,
        abstract: frontmatter.abstract,
        keywords: frontmatter.keywords,
        featured: frontmatter.featured
      });
    }
  }

  // Sort by year (newest first)
  publications.sort((a, b) => b.year - a.year);
  
  return publications;
}