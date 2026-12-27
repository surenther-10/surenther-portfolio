# Surenther S — Personal Portfolio

A dark-themed personal portfolio built with **React**, **Vite**, **Tailwind CSS**, **GSAP (ScrollTrigger)**, and **Three.js**.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Updating Your Content

All portfolio content is centralized in **`src/data/portfolioData.js`**.

### Replace Your Photograph
Overwrite `public/images/profile.png` (or update `profile.photo` in `src/data/portfolioData.js`).

### Add or Update Skills
Edit `skills.categories` or `skills.exploredThroughProjects.items` in `src/data/portfolioData.js`. Use `level: 'Learning'` to mark skills currently in progress.

### Add or Update Projects
Edit the `projects` array in `src/data/portfolioData.js`. Place screenshots in `public/images/projects/` and reference them like:

```js
screenshots: [
  { src: '/images/projects/rentflow-1.png', caption: 'Overview screen' },
]
```

### Add or Update Certifications & Achievements
Place certificate images or PDFs inside `public/certificates/` and update `certifications.items` in `src/data/portfolioData.js`. Set `isPlaceholder: false` once you replace a template entry.

### Update Experience & Contact Links
Edit `experience` (dates, responsibilities, technologies) and `contact` (`email`, `linkedin`, `github`, optional `formEndpoint`).
