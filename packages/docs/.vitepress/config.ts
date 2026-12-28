import { defineConfig } from "vitepress";
import {
  groupIconMdPlugin,
  groupIconVitePlugin,
} from "vitepress-plugin-group-icons";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: "en-US",
  title: "File Snapshots",
  description: "Write tests with file snapshots in Playwright and Vitest.",
  base: "/file-snapshots/",
  srcDir: "src",
  cleanUrls: true,
  lastUpdated: true,

  markdown: {
    config(md) {
      md.use(groupIconMdPlugin);
    },
  },
  vite: {
    plugins: [groupIconVitePlugin()],
  },

  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    search: {
      provider: "local",
    },

    nav: [
      { text: "Home", link: "/" },
      { text: "General", link: "/general/" },
      { text: "Playwright", link: "/playwright/" },
      { text: "Vitest", link: "/vitest/" },
    ],

    sidebar: {
      "/general/": [
        {
          text: "General",
          items: [
            { text: "Introduction", link: "/general/" },
            { text: "Normalizers", link: "/general/normalizers" },
            {
              text: "File Path Resolvers",
              link: "/general/file-path-resolvers",
            },
            {
              text: "Snapshot References",
              link: "/general/snapshot-references",
            },
            { text: "CLI", link: "/general/cli" },
          ],
        },
      ],
      "/playwright/": [
        {
          text: "Playwright File Snapshots",
          items: [
            { text: "Overview", link: "/playwright/" },
            { text: "Getting Started", link: "/playwright/getting-started" },
            { text: "Writing Tests", link: "/playwright/writing-tests" },
            { text: "Configuration", link: "/playwright/configuration" },
            {
              text: "File Matchers",
              collapsed: false,
              items: [
                {
                  text: "toMatchJsonFile",
                  link: "/playwright/file-matchers/to-match-json-file",
                },
                {
                  text: "toMatchTextFile",
                  link: "/playwright/file-matchers/to-match-text-file",
                },
              ],
            },
          ],
        },
        {
          text: "Semantic Snapshots",
          collapsed: false,
          items: [
            {
              text: "Getting Started",
              link: "/playwright/semantic-snapshots/",
            },
            {
              text: "JSON Snapshot",
              link: "/playwright/semantic-snapshots/json-snapshot",
            },
            {
              text: "Markdown Table Snapshot",
              link: "/playwright/semantic-snapshots/markdown-table-snapshot",
            },
            {
              text: "Custom Snapshots",
              link: "/playwright/semantic-snapshots/custom-snapshots",
            },
          ],
        },
        { text: "ARIA Snapshots", link: "/playwright/aria-snapshots" },
      ],
      "/vitest/": [
        {
          text: "Vitest File Snapshots",
          items: [
            { text: "Overview", link: "/vitest/" },
            { text: "Getting Started", link: "/vitest/getting-started" },
            { text: "Writing Tests", link: "/vitest/writing-tests" },
            { text: "Configuration", link: "/vitest/configuration" },
            {
              text: "File Matchers",
              collapsed: false,
              items: [
                {
                  text: "toMatchJsonFile",
                  link: "/vitest/file-matchers/to-match-json-file",
                },
                {
                  text: "toMatchTextFile",
                  link: "/vitest/file-matchers/to-match-text-file",
                },
                {
                  text: "toMatchMarkdownTableFile",
                  link: "/vitest/file-matchers/to-match-markdown-table-file",
                },
              ],
            },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/cronn/file-snapshots" },
    ],

    editLink: {
      pattern:
        "https://github.com/cronn/file-snapshots/edit/main/packages/docs/src/:path",
      text: "Edit this page on GitHub",
    },
  },
});
