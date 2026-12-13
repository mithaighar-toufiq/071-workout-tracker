# #071 — Workout Tracker (Intermediate)

Log training, track volume and personal records — offline, in one HTML file.

## Features
- **CRUD entries**: date, exercise (with suggestions), sets, reps per set, weight in kg (0 = bodyweight). Add, edit and delete.
- **Volume stats**: total entries, training days, lifetime volume (sets × reps × weight), and last-7-days volume.
- **Personal records** per exercise: heaviest weight lifted, plus an Epley estimated 1RM (weight × (1 + reps/30)).
- **Canvas bar chart** of training volume per day (last 14 training days).
- Filter history by exercise name; validation with clear errors; empty states.
- "Load sample week" seeds six example entries so you can see it working (sample data, clearly labelled — delete them anytime).
- Everything persists in your browser's `localStorage` on this device only.

## How to run
Open `index.html` in any modern browser (`file://` works). No server, build step or internet needed.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, hand-drawn canvas chart. No CDN, external assets or APIs.

## Honest limits
- One weight per entry — drop sets / varying weights per set need separate entries.
- Estimated 1RM is a formula, not a measurement; it gets unreliable above ~10 reps.
- Data lives in one browser's `localStorage`; clearing site data deletes your log. There is no sync or backup.

Built by MITHAIGHAR TOUFIQ
