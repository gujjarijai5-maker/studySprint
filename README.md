# StudySprint — Smart Study Planner

StudySprint helps a student see how much time went into each subject, which sessions felt difficult and what needs revision. A browser stores the study log locally. No account, server, API keys or build step are needed.

## Try it
Open index.html in a browser with storage enabled. For a public demo, upload all six files directly to the root of a GitHub repository and enable GitHub Pages from the main branch root. Use fictional data only.

Click **Try sample data** on an empty log. Four fictional sessions add up to three hours. With the default ten-hour goal, the gap is seven hours. Science was last studied three days ago. Add 60 minutes of Science today and the reminder disappears. The total becomes four hours and progress reaches 40%. Delete that new entry to restore the reminder.

## Features and calculations
- Log a date, subject, optional topic, whole minutes and confidence from 1 to 5. Future dates, empty subjects and totals over 24 hours a day are rejected.
- Review saved history newest first. Edit or confirm deletion of any session.
- Filter the history by subject and inclusive date range. Dashboard figures stay independent of filters.
- Set a weekly target in hours. The dashboard sums today and six earlier local dates. Bars compare weekly subject minutes with the most studied subject.
- Lowest confidence uses the lowest individual rating in all saved history. The newest such session breaks ties.
- Reminders use the latest date per subject, starting at three calendar days without study. The other alert compares rolling minutes with the target.
- The streak counts consecutive study days ending today. Multiple sessions on one day count once.

## Screenshots
![Desktop dashboard with fictional sessions](desktop.png)

<img src="mobile.png" alt="Mobile dashboard and history" width="320">

## Implementation and tools
- HTML, CSS, vanilla JavaScript, browser Date and localStorage APIs. No third-party app libraries or app builder.
- OpenAI ChatGPT (Codex) generated the code, README, tests and demo assistance. Development and checks used Bash, Python, python-docx, Node.js, Qt WebEngine through 3D Slicer, ImageMagick and ZIP packaging. Chromium via Playwright was attempted but unavailable. FFmpeg was used for demo preparation.
- Intended distribution tools are GitHub, GitHub Pages and Google Drive.
- Browser checks covered adding, editing, deleting, reloading, filtering, validation, goal changes, reminders and both edges of the rolling window. Screenshots show 1280 and 390 pixel viewports.

Data stays on this browser and website origin. Private browsing data may be temporary. Clearing site storage removes the history. No cloud sync or background notifications.
