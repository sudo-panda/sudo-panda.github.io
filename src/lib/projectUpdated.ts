import type { CollectionEntry } from "astro:content";

const cache = new Map<string, Promise<Date | undefined>>();

const fetchLastCommit = async (repo: string): Promise<Date | undefined> => {
  try {
    // the public feed needs no token and doesn't use up the GitHub API limit
    const response = await fetch(
      `https://github.com/${repo}/commits/HEAD.atom`,
      { signal: AbortSignal.timeout(15_000) },
    );
    if (!response.ok) {
      throw new Error(`GitHub answered with status ${response.status}`);
    }
    const updated = (await response.text()).match(
      /<updated>(.*?)<\/updated>/,
    )?.[1];
    const date = new Date(updated ?? "");
    if (Number.isNaN(date.valueOf())) throw new Error("no date in the feed");
    return date;
  } catch (error) {
    const message = `could not get the last commit date of ${repo} (${error})`;
    // never publish the projects in the wrong order
    if (process.env.CI) throw new Error(message);
    console.warn(message);
    return undefined;
  }
};

// `updated` from the project file, or else the last commit of its GitHub repo
const getUpdated = async ({
  data: { updated, repo },
}: CollectionEntry<"projects">) => {
  if (updated) return updated;
  const name = repo?.match(
    /^https:\/\/github\.com\/([^/]+\/[^/?#]+?)(?:\.git)?\/?$/,
  )?.[1];
  if (!name) return undefined;
  if (!cache.has(name)) cache.set(name, fetchLastCommit(name));
  return cache.get(name);
};

// last updated first, projects without a date at the end
export const sortByUpdated = async (projects: CollectionEntry<"projects">[]) =>
  (
    await Promise.all(
      projects.map(async (project) => ({
        project,
        time: (await getUpdated(project))?.valueOf() ?? 0,
      })),
    )
  )
    .sort((a, b) => b.time - a.time)
    .map(({ project }) => project);
