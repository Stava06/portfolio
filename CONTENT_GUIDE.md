# Content guide

Everything on the site comes from a few text files, so you never need to touch the code.
After any change, run `npm run dev` to see it, then commit and push. Vercel redeploys on its own.

You can also edit files directly on github.com (open the file, then the ✏️ pencil icon, then
**Commit changes**).

---

## Add a project (about 5 minutes)

1. Go to `src/content/projects/`.
2. Copy `_template.md` and name the copy after the project, using lowercase and dashes, e.g.
   `log-anomaly-detector.md`. The file name becomes the URL: `/projects/log-anomaly-detector`.
3. Fill in the top part, between the two `---` lines:

   ```yaml
   ---
   title: Log Anomaly Detector
   summary: Flags suspicious login patterns in auth logs using an LLM classifier.
   roles: [AI, Security] # any of: Backend, AI, Security, Full Stack
   stack: [Python, FastAPI, PostgreSQL, Claude API]
   github: https://github.com/Stava06/log-anomaly-detector
   live: https://demo.example.com # optional: delete the line if none
   featured: true # featured projects are listed first
   date: 2027-01-15
   ---
   ```

4. Optional: write a case study under the second `---` using the headings already in the
   template (Problem, Approach, Architecture, Security considerations, Result, What I'd improve).
   If you leave this part empty, the card simply has no "Case study" link.
5. Optional image: put a screenshot in `public/projects/` and add
   `image: /projects/your-file.png` and `imageAlt: short description`.
6. Save. The **Projects** section and its nav link appear automatically.

To hide a project without deleting it, add `draft: true`.

## Add a post (Writing section)

Same steps in `src/content/posts/`: copy `_template.md`, fill in `title`, `summary` and `date`,
and write the post in Markdown below the `---`.

## Edit your details, skills or timeline

Open `src/data/profile.ts`. Everything is labeled:

- `headline`, `summary`, `location`, `about`: the text at the top of the page
- `links`: email, GitHub, LinkedIn
- `skills`: groups of chips; add or remove strings in `items`
- `timeline`: one block per event. To add a job, copy an existing block and change it:

  ```ts
  {
    title: 'Backend Engineer',
    org: 'Company Name',
    start: 2027,
    end: 'Present',          // or a year, e.g. 2028
    dateLabel: 'Jan 2027 – Present', // optional, finer dates
    category: 'work',        // work | military | education | volunteering | sports
    highlights: ['One achievement.', 'Another achievement.'],
  },
  ```

  The order doesn't matter: the timeline sorts itself oldest to newest, left to right, and alternates cards above and below the line.
  `confidential: true` shows a "Details classified" badge and hides the description.

- `certifications`: add `{ name: 'AWS Certified Developer', issuer: 'AWS', year: '2027', url: '...' }`
  and the **Certifications** section appears.

## Replace the CV

Overwrite `public/cv.pdf` with the new file, keeping the same name.

## After changing your name or headline

Run `npm run og` to regenerate the link-preview image (`public/og-image.png`).
