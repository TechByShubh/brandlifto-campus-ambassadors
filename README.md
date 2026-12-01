# Brandlifto Campus Ambassador Program (UI prototype)

A clickable prototype of a campus ambassador platform: a public site and the student portal behind it.

**Open it:** the GitHub Pages link for this repo. Start on the home page, or jump straight in:
`#apply` · `#login` · `#dashboard` · `#tasks` · `#projects` · `#learn` · `#lesson-1` · `#leaderboard` · `#rewards` · `#sessions` · `#profile` · `#admin`

## What's in it
- **Public site:** hanging 3D glass ambassador pass (drag it, tap to flip), liquid-glass navigation, programme route, domains, Academy videos, milestone rewards, 3D league medals, live leaderboard preview, resume, speaker sessions, partners, stories, FAQ.
- **Apply:** 5-step application with validation, college ID upload and a success screen.
- **Sign in:** Google button or email with a one-time code (prototype code: `271027`).
- **Portal:** dashboard with referral link and chart, tasks with proof submission, team projects, Academy with a working lesson player (chapters, captions, transcript, quiz, notes), leaderboard with filters, rewards store and certificate, sessions calendar, auto-built profile and resume, organiser console (approvals, submissions, create task, broadcast).
- **Extras:** Ctrl+K command palette, notifications, light and dark themes, phone layout with a glass dock.

## Notes
- All names, numbers, partners, stories and people are **sample content** for the prototype.
- Liquid glass refraction is real (SVG displacement inside `backdrop-filter`) in Chrome and Edge; Safari and Firefox show frosted glass instead.
- The brand name lives in one place, `js/data.js` → `BRAND` (currently Brandlifto).
- Photos are from Wikimedia Commons under Creative Commons licences; credits are in the site footer and `assets/credits.json`.

Static HTML, CSS and JavaScript with three.js from a CDN. No build step.
