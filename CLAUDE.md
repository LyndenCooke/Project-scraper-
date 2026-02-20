# GitHub Trend Hub — Project Brain

## CRITICAL RULES
- Use British English spelling and punctuation throughout
- Never use emojis anywhere
- Mobile-first responsive design
- Dark mode UI with premium feel
- All project descriptions must be written in plain English. No developer jargon. Explain what the project does, who it is for, and why someone would care, as if explaining to a non-technical person.
- GitHub Pages compatible. Static site only, no server-side code.
- No placeholder text or TODO comments. Every feature must work.

## What This Project Does
A GitHub trending project scraper and display dashboard. It pulls trending and most-starred repos from GitHub, displays them in a clean visual grid, and lets users click into each project to see either a live preview or a simplified plain-English summary.

## Preview Logic
- If the repo has a homepage URL that can be embedded: show a live iframe preview
- If not: show a simplified summary card with plain-English description, key stats (stars, language, forks), and a direct link to the repo
- Never show raw README content full of jargon

## Tech Stack
- HTML, CSS, JavaScript (vanilla, no frameworks)
- GitHub REST API for fetching data
- Static site deployable to GitHub Pages
- CSS Grid for layout
- Fetch API for data

## Design Direction
- Dark background (#0D1117, matching GitHub dark mode)
- Card-based grid layout
- Accent colour: #58A6FF (GitHub blue)
- Secondary accent: #1F6FEB
- Clean sans-serif typography (system fonts are fine)
- Subtle hover animations on cards
- Responsive: works on mobile and desktop

## Project Structure
index.html
css/style.css
js/app.js
js/api.js
js/preview.js

## Tabs
- Trending: GitHub trending repos (use GitHub search API sorted by stars with recent date filters)
- Most Starred: Most starred repos overall using the GitHub search API

## Card Display
Each card shows: project name, plain-English description, stars count, language, and a Preview button.

## Preview Behaviour
- Clicking Preview opens a modal overlay
- If repo has a homepage field and the URL is embeddable: show iframe
- If not: show clean summary with plain-English description, key stats, and link to repo
