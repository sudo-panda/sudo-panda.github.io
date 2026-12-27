<img src="public/images/favicon.svg" alt="" width="64" height="64">

# Baidyanath Kundu

I'm a software engineer working on compilers, systems and machine learning. This is the source of my blog and portfolio.

**Visit the site: [sudo-panda.github.io](https://sudo-panda.github.io)**

- [Blog](https://sudo-panda.github.io)
- [Projects](https://sudo-panda.github.io/projects)
- [Resume](https://sudo-panda.github.io/resume)

## Working on the site

Built with [Astro](https://astro.build) and Tailwind CSS.

### Commands

| Command | What it does |
|---|---|
| `pnpm install` | Install dependencies (Node 22 or later) |
| `pnpm dev` | Local server, including drafts |
| `pnpm build` | Production build in `dist/`, without drafts |
| `pnpm check` | Type check |

### Where things live

| Content | Location |
|---|---|
| Blog posts | `src/content/blog/` |
| Projects | `src/content/projects/` |
| Resume and About | `src/content/pages/` |
| Site title, menu, social links, colours | `src/config/` |
| Images | `public/images/` |

To link a post to a project, add `project: <file name>` to the top of the post, using the name of the file in `src/content/projects/` without `.md`.

Posts and projects share the same tags. Add `tags: ["Python", "LLVM"]` to the top of either, and each tag gets a page that lists both.

### Project pages

If a project's `repo` is a public GitHub repository, its README is copied onto the project page each time the site is built.

- To add to it, write below the `---` lines in the project file. Your text appears above the README.
- To replace it, set `readme: false` and write your own text.

Projects are listed by last update, using the date of the last commit in `repo`. For a project without a public GitHub repository, set `updated: YYYY-MM-DD`. Projects without a date come last.

After changing `repo` or `readme`, restart `pnpm dev` to see the result.

### Deployment

Pushing to `main` deploys the site through GitHub Actions. It is also rebuilt once a day, which picks up README changes and publishes posts whose date has arrived.

## Credits

Based on the MIT-licensed [Astroplate](https://github.com/zeon-studio/astroplate) template.
