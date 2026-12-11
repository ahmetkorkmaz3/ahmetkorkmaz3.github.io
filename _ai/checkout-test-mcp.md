---
title: checkout-test-mcp
kind: mcp
year: 2026
order: 1
summary: An MCP server that lets AI agents run end-to-end checkout and payment test scenarios on e-commerce test environments, and get results they can act on.
stack: [TypeScript, MCP, Playwright]
repo: ahmetkorkmaz3/checkout-test-mcp
npm: checkout-test-mcp
glama: ahmetkorkmaz3/checkout-test-mcp
---

## What it does

You ask the agent: "Run the 3D Secure failure scenario on staging and tell me what broke." The agent starts the run, waits for the verdict and reads the result.

- `list_scenarios` shows the scenarios, the targets and the test cards.
- `run_scenario` starts a run in the background. The same idempotency key never starts a second checkout.
- `get_run_result` gives the verdict, the failing step, the likely causes, the next actions, a screenshot, and the console and network failures.
- `compare_runs` shows what broke between two runs of the same scenario, for example before and after a deploy.
- `inspect_target` reads a new shop and suggests scenarios. `save_scenario` checks and saves them.

## Safe by default

- The agent sends a target name, never a URL. Every browser request goes through a host allowlist.
- A host must look like a test environment, such as `localhost`, `*.test` or `staging`.
- Card values come only from the published test cards of payment providers.
- A run on a production target needs your yes each time.

## How it works

Scenarios are YAML files. Playwright runs them in Chromium or Google Chrome. The server uses the stdio transport, and it is in the MCP Registry as `io.github.ahmetkorkmaz3/checkout-test-mcp`.
