import { getSinglePage } from "@/lib/contentParser.astro";
import { sortByDate } from "@/lib/utils/sortFunctions";
import { getEntry, type CollectionEntry } from "astro:content";

// posts that name this project in their frontmatter, newest first
export const getProjectPosts = async (
  projectId: string,
): Promise<CollectionEntry<"blog">[]> =>
  sortByDate(
    (await getSinglePage("blog")).filter(
      (post) => post.data.project?.id === projectId,
    ),
  );

// the project a post belongs to, or undefined if it has none or is unpublished
export const getPostProject = async (post: CollectionEntry<"blog">) => {
  const { project } = post.data;
  if (!project) return undefined;

  if (!(await getEntry(project))) {
    throw new Error(
      `Post "${post.id}" has project "${project.id}", but there is no file with that name in src/content/projects/`,
    );
  }
  return (await getSinglePage("projects")).find(({ id }) => id === project.id);
};
