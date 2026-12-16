# Omkar Films

Frontend-only React and TypeScript site with Vite, Tailwind, React Router, GSAP ScrollTrigger, Lenis and PhotoSwipe. Seven pages and a custom error page are rendered as static HTML at build time. All media and fonts are local. No credentials or server are needed.

## Local use

Tested with Node 24.24.0 and npm 11.6.2. Run these commands from the directory containing package.json. Stop local servers before reinstalling dependencies on Windows. The Rollup override uses the official WebAssembly distribution for machines with native module restrictions.

```sh
npm ci
npm run dev
```

Run these checks before deployment. The browser suite starts and stops a Vite preview automatically and requires installed Google Chrome. Set AXE=1 to include WCAG A and AA automation, or CHANNEL=msedge to run on Edge.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run smoke
npm run preview
```

Run `npm run test:mobile` after building to check touch layouts, motion, reduced motion and package navigation at Pixel, Galaxy and iPhone sizes in Chrome. To check iPhone sizes in WebKit, install it with `npx playwright install webkit` and set `MOBILE_WEBKIT=1` before running the test. These are browser emulations and do not replace testing on physical devices.

Use the preview URL in a browser. Opening dist/index.html via file protocol will not resolve root-relative assets. Each production build recreates dist.

## Editing

- Edit src/content.ts for route metadata, services, prices, package details and contact destinations. Update the matching tests and the displayed number in App.tsx if the WhatsApp destination changes. The enquiry form opens a WhatsApp draft only. It never stores submissions or confirms delivery.
- Edit src/App.tsx for editorial copy, homepage slides, package links, menu and enquiry form. src/style.css includes design tokens and responsive rules. src/motion.ts loads only for fine pointers without reduced motion.
- Touch devices use native scrolling and the lightweight reveals and parallax in src/mobileMotion.ts and src/mobile-motion.css. Motion is disabled when reduced motion is preferred.
- src/photos.json maps each image ID to its public path, category, alt text, full dimensions and vertical focus percentage. Export metadata-free WebP files at 480, 800, 1200 and 1920 pixels wide with matching aspect ratios. Keep the suffixes used by Picture. Update the photo arrays in src/media.tsx and the social preview in public/media/share.jpg when changing work.
- The films array in src/media.tsx lists media stems, descriptive titles, durations and scene descriptions. Files in public/media use matching .mp4 and .jpg stems. Use H.264 with AAC and fast-start metadata. The first two films are weddings, the next two are pre-weddings, and studio is the portrait behind-the-scenes film. The poster and video load separately. Preserve the two bundled font licenses.
- Original master files, Drive identifiers, brochures and unselected material are outside the site. The site contains 12 wedding photographs, 10 pre-wedding photographs, the founder portrait, four portfolio films and a behind-the-scenes clip.

## Cloudflare Pages

Connect this private repository to Pages with main as the production branch. Use npm run build and dist as the output directory. Node 24 is set in .node-version. The portfolio is static. No Functions or paid bindings are required.

Push edits to a feature branch for a noindex preview. Merge into main for production. Production metadata uses the stable pages.dev hostname derived from CF_PAGES_URL. When connecting a custom domain, set SITE_URL to the verified HTTPS origin in production and rebuild. Verify the sitemap, robots.txt, page URLs, video playback and contact form after a change.

## Outage recovery

The production build generates /sw.js from the seven public pages. After the first successful install the browser can use a saved page on network failure, a 5xx response or a wait longer than 4.5 seconds for response headers. Reload to request live content. The notice links to the previous hosted copy. Keep that link current in scripts/generate-worker.mjs.

Storage can be cleared or blocked. Visitors opening the site for the first time still need a successful connection. Only the main image, scripts, styles, icon and primary fonts are saved alongside page content. Other media require network access. Test with npm run build followed by npm run test:recovery and npm run smoke.
