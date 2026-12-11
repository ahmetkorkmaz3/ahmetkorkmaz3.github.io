---
title: seo-probe-mcp
kind: mcp
year: 2026
order: 2
summary: A read-only MCP server for SEO audits by AI agents. It covers page signals, indexability, robots.txt, sitemaps, Lighthouse, PageSpeed Insights, Core Web Vitals and Google Search Console.
stack: [TypeScript, MCP, Lighthouse]
repo: ahmetkorkmaz3/seo-probe-mcp
npm: seo-probe-mcp
glama: ahmetkorkmaz3/seo-probe-mcp
---

## What it does

You ask the agent: "Audit this product page and tell me why Google does not index it." The agent calls `page_audit` for the page, `robots` for the crawl rules and `gsc_inspect` for the state in the Google index.

- `page_audit` and `check_urls` give the title, the canonical link, the robots directives, hreflang, JSON-LD and the redirect chain.
- `robots` and `sitemap` read the crawl rules and the sitemap files of a site.
- `lighthouse` runs Lighthouse in a local Chrome, also for localhost and staging.
- `pagespeed` and `crux` give lab data and the Core Web Vitals of real Chrome users.
- `gsc_query`, `gsc_inspect`, `gsc_sites` and `gsc_sitemaps` read Google Search Console.

## Results an agent can use

Each finding has a code, such as `noindex_meta` or `canonical_elsewhere`. Each error has a likely cause and next actions. The agent does not have to parse HTML with shell commands.

## How it works

All 11 tools only read. Five tools need no key and no account. The server refuses private network addresses, and each fetch has a size cap and a time limit. It uses the stdio transport, and it is in the MCP Registry as `io.github.ahmetkorkmaz3/seo-probe-mcp`.
