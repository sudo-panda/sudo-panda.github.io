import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import type { Loader } from "astro/loaders";
import { slug } from "github-slugger";
import matter from "gray-matter";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const PROJECTS_FOLDER = "src/content/projects";
const FILE_NAMES = ["README.md", "readme.md", "Readme.md"];

type Node = {
  type: string;
  depth?: number;
  url?: string;
  value?: string;
  children?: Node[];
};

// READMEs are written for GitHub, so relative links and images must point back
// there. The first main heading is dropped, as the page already has a title.
const adaptReadme = (options: { repo: string }) => (tree: Node) => {
  const { repo } = options;
  const absolute = (url: string, isImage: boolean) => {
    if (/^(#|\/\/|[a-z][a-z\d+.-]*:)/i.test(url)) return url;
    const base = isImage
      ? `https://raw.githubusercontent.com/${repo}/HEAD/`
      : `https://github.com/${repo}/blob/HEAD/`;
    return new URL(url.replace(/^\/+/, ""), base).href;
  };
  const isImagePath = (url: string) =>
    /\.(png|jpe?g|gif|svg|webp|avif)([?#]|$)/i.test(url);

  let titleDropped = false;
  const walk = (node: Node) => {
    if (node.url !== undefined) {
      node.url = absolute(
        node.url,
        node.type === "image" ||
          (node.type === "definition" && isImagePath(node.url)),
      );
    }
    if (node.type === "html" && node.value) {
      node.value = node.value.replace(
        /\b(src|srcset|href)=(["'])(.*?)\2/gi,
        (_, name, quote, url) =>
          `${name}=${quote}${absolute(url, name.toLowerCase() !== "href")}${quote}`,
      );
      if (!titleDropped && /<h1[\s>][\s\S]*?<\/h1>/i.test(node.value)) {
        node.value = node.value.replace(/<h1[\s>][\s\S]*?<\/h1>/i, "");
        titleDropped = true;
      }
    }
    node.children = node.children?.filter((child) => {
      if (titleDropped || child.type !== "heading" || child.depth !== 1) {
        return true;
      }
      titleDropped = true;
      return false;
    });
    node.children?.forEach(walk);
  };
  walk(tree);
};

// returns undefined if the repository is private, missing or has no README
const fetchReadme = async (repo: string) => {
  for (const name of FILE_NAMES) {
    const response = await fetch(
      `https://raw.githubusercontent.com/${repo}/HEAD/${name}`,
      { signal: AbortSignal.timeout(15_000) },
    );
    if (response.ok) return response.text();
    if (response.status !== 404) {
      throw new Error(`GitHub answered with status ${response.status}`);
    }
  }
  return undefined;
};

// Copies the GitHub README of every project that has a `repo` link, unless the
// project sets `readme: false`. Entries use the same id as the project.
export const readmeLoader = (): Loader => ({
  name: "github-readmes",
  load: async ({ store, logger, config }) => {
    const wanted = new Set<string>();
    const files = existsSync(PROJECTS_FOLDER)
      ? (await readdir(PROJECTS_FOLDER, { recursive: true })).filter((file) =>
          /\.mdx?$/.test(file),
        )
      : [];

    for (const file of files) {
      const { data } = matter(
        await readFile(path.join(PROJECTS_FOLDER, file), "utf8"),
      );
      const repo = String(data.repo ?? "").match(
        /^https:\/\/github\.com\/([^/]+\/[^/?#]+?)(?:\.git)?\/?$/,
      )?.[1];
      if (!repo || data.readme === false) continue;

      const id = file
        .replace(/\.mdx?$/, "")
        .split(path.sep)
        .map((part) => slug(part))
        .join("/");

      try {
        const markdown = await fetchReadme(repo);
        if (markdown === undefined) {
          logger.warn(`${file}: no public README.md found in ${repo}`);
          continue;
        }
        const processor = await createMarkdownProcessor({
          shikiConfig: config.markdown.shikiConfig as any,
          remarkPlugins: [[adaptReadme as any, { repo }]],
        });
        const { code, metadata } = await processor.render(markdown);
        store.set({
          id,
          data: { repo },
          rendered: {
            html: code,
            metadata: { headings: metadata.headings, imagePaths: [] },
          },
        });
        wanted.add(id);
      } catch (error) {
        const message = `${file}: could not copy the README of ${repo} (${error})`;
        // never publish a page that is silently missing its README
        if (process.env.CI && !data.draft) throw new Error(message);
        logger.warn(message);
        // keep the copy from an earlier run, if there is one
        if ((store.get(id)?.data as any)?.repo === repo) wanted.add(id);
      }
    }

    for (const id of store.keys()) {
      if (!wanted.has(id)) store.delete(id);
    }
  },
});
