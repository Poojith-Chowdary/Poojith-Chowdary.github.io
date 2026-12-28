# Poojith Chowdary Manne: portfolio

Static HTML, CSS and JavaScript site for GitHub Pages. No build step and no dependencies. The only external request is Google Fonts (Newsreader and IBM Plex Sans), and the site falls back to Georgia and system fonts without it.

## Interactive features
- **Focus filter** in the hero: highlights the roles and projects about machine learning, computer vision or software engineering.
- **Skill filter**: selecting a skill highlights where it was used and shows how many roles and projects use it. Skills no listed item uses are shown dashed.
- Both filters are shareable by URL, for example `?focus=cv` or `?skill=python`.
- **Project details**: each project opens a short write-up (problem, approach, results).
- **Experience**: each role expands to show what was done.
- Scroll progress bar, active-section navigation, mobile menu, copy-email button.

## Update the live site
Extract this archive into the local repository, keeping its `.git` folder. From `C:\Portfolio` run `git pull --rebase origin main` before copying the new files, then `git add -A`, `git commit -m "Redesign portfolio"` and `git push`. Delete the old tracked `poojith-portfolio-site.zip` if it remains. GitHub Pages should already use main / root.

## Local preview
Run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Edit
- `index.html`: all content. Each role and project has `data-lens` (ml, cv, eng) and `data-skills` attributes that drive the filters. Add a skill key to an item and it appears in the skill count automatically.
- `assets/css/styles.css`: colors and type are variables at the top.
- `assets/js/main.js`: filter, dialog, navigation and copy behavior.
- `assets/Poojith_Chowdary_Resume.pdf`: the downloadable resume. Replace it when your resume changes.

## Content notes
Only figures that appear in the project repositories are shown: 0.9716 AUC-ROC, 95.2% recall, 25 FPS, 96.91% and 86.08% validation accuracy, and 4th of 20 teams. Confirm them before sharing widely.
