---
title: Strata
category: Developer tools
order: 2
year: 2025
role: CLI design and engineering
tools: Go, PostgreSQL, GitHub Actions
image: /images/strata.svg
alt: An exploded drawing of stacked database tables highlights additions and deletions in vermilion.
summary: A command-line tool that shows reviewers how a migration would change a database schema.
sample: true
---

## Reading a migration backwards

What would disappear if this branch shipped? Answering that question can mean reading several SQL files, following renames and remembering which constraints were present at the start.

For this concept I designed a review tool that compares the database before and after a change. The output belongs beside the code review, where the author can still explain a surprising deletion.

## Compare two catalogues

Strata would run the existing migrations in a disposable database, take a snapshot of the catalogue and apply the proposed changes there. A second snapshot gives the comparison a common format, even when two engineers wrote their SQL very differently.

The comparison groups columns by schema and table, then sorts them by name. Stable ordering keeps two runs of the same change easy to compare. A plain text report serves the terminal and a JSON version feeds the review workflow.

## Where the tool should hesitate

A missing column and a new one of the same type could indicate a rename. They could also describe two unrelated changes. Guessing wrong would hide a potential deletion.

My design keeps both changes visible and lets the reviewer resolve the ambiguity. The first fixtures I’d use to evaluate it are a harmless reorder, a column rename and a migration that silently drops a constraint.
