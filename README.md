# AviaRadar — news processing core

An offline, dependency-free extraction of the aviation news filtering and ranking module from the AviaRadar Manus export dated 2026-12-31. This is an initial standalone release of the offline core (v0.1.0), not a verified release of the complete production system.

## Features

- Strict 24-hour publication-time filter with a five-minute future clock-skew allowance.
- Russian and English aviation relevance heuristics and topic exclusions.
- Airport, airline, destination and freshness ranking.
- JSON input/output and exact-URL deduplication within a single run.

## Quick start

Requires Node.js 22.13 or newer. No packages, API keys, or network access required.

```sh
npm test
node --experimental-strip-types src/cli.mjs examples/news.json 2026-08-17T12:00:00Z
```

Input fields: `title`, `description`, `url`, `sourceName`, optional `pubDate` (ISO 8601). Undated news is excluded. The example is synthetic.

## Limitations

Heuristic relevance and scoring are not fact-checking. Substring matches can cause false positives or exclusions. The CLI deduplicates exact URLs only, in a single run. RSS collection, LLM generation, persistent deduplication, scheduling, Telegram publishing and the dashboard are not included in this extraction. No live services are contacted. No third-party adoption is claimed.

## Provenance and license

The filtering and ranking code was extracted from `scraper.ts` in the supplied export; the offline CLI, tests and explicit reference clock are new reconstruction work. The original source tree and dependency lockfile were not recovered. The standalone core and newly authored supporting files are distributed under the MIT license. The separate production deployment, exported logs and other material are not included. No third-party adoption is claimed.
