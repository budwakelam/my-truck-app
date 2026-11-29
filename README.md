# My Truck — Addy & Lexie

A premium dark, mobile-friendly pretend automotive app for the real red **24RAM1500 / iYofe licensed Ram 1500 RHO ride-on toy**. This project lives entirely in the existing **girls-ram-page/** folder; everything uses relative URLs.

**Current status:** Version 1 has a complete frontend. All controls are simulated and **do not control or connect to the physical truck**.

## Open the app

Serve this folder as a static website. From the repository root, you can run:

    python -m http.server 8080

Then visit **http://localhost:8080/girls-ram-page/**. Opening the HTML directly in a browser works for most features but lacks some browser features (service worker, camera in some browsers). A secure HTTPS site or localhost is recommended.

No Node, framework, package manager, backend, accounts, analytics or API keys are required. The app can be installed to a supported mobile browser's home screen after visiting a hosted HTTPS URL.

## What it does

- **Garage:** 16-frame swipe/drag/arrow-key view of the actual red truck. Real transparent PNG images, headlights overlay, doors-open and tailgate-down shots; virtual engine, lock, lights, horn, music and key fob. A close-up tour uses the real photos of the wheel, dashboard, seats, tires, pedals, badge and driver's view.
- **Drive:** keyboard or touch-and-hold acceleration, braking and steering, seatbelt/start safety sequence, traffic cones, speedometer, distance and a 300-metre clean-drive challenge.
- **Park:** overhead truck, forward/reverse, steering, brake-to-park, parking streak, optional easier parking geometry. Includes a required reverse-gear practice step in the 12-part academy.
- **Fun:** washable/muddy truck mini-game, simulated parent remote moving a truck in a practice lot, plus open-road, off-road, night and Christmas driving scenes.
- **Academy:** 12 no-fail mini-lessons following the major truck controls and driving actions. A browser read-aloud option provides spoken guidance. Free replay is allowed.
- **Licence:** personalized **novelty** Junior Driver's Licence for **Addelyn Wood (Addy)** or **Alexis Wood (Lexie)**, shown as an earned garage wallet card. A camera or uploaded photo can be added. Export a PNG. The generated blank licence artwork is available as a reference.
- **Profiles:** completely independent in-browser progress for Addy and Lexie using localStorage. No server upload or photo collection.

## Source map

- \`index.html\` — six-screen accessible responsive app and modals
- \`styles.css\` — pure-black premium automotive design, desktop and mobile styles
- \`app.js\` — truck states, spin frames, 2 Canvas games, wash, remote, badges, progress, spoken guidance, photo capture and licence PNG export
- \`manifest.webmanifest\` and \`icon.svg\` — installable app metadata and scalable icon
- \`sw.js\` — optional service-worker offline shell and viewed-image caching
- \`generated/\` — uploaded image output for the red truck, 360 sequence, fob, overhead, novelty licence, feature states
- \`assets/\` — factory and photo reference collection, unchanged
- \`audio/RECORDING-GUIDE.md\` — requested recording names, priority and recording tips

## Audio behavior

An audio system is wired in already. Add MP3 recordings into \`girls-ram-page/audio/\` using the exact names in \`audio/RECORDING-GUIDE.md\`. When those files are missing, the app uses simple browser-generated cue sounds; it does **not** ship with counterfeit truck engine or copyrighted music. The toggle in the header turns game audio on and off; guided spoken lesson hints use the browser's own voices.

## Testing and deployment notes

Test on a phone, tablet and desktop browser. Most touch driving controls are **press and hold** (not tap). Browser keyboard: **W/↑** gas, **S/↓** brake, **A/←** left, **D/→** right. Camera access must be granted on HTTPS/localhost and is optional.

Photos and academy progress are stored on **that browser/device only**. Clearing site data will delete them. Driver's licences are just fun children's cards, not real ID. The date on the garage delivery label reflects the estimated Friday, December 11, 2026 arrival, not a confirmed gift reveal time.

For best 360 quality, all sixteen images should be aligned and scaled similarly. They currently use the exact uploaded generated set. The other red state shots and reference photos are intentionally not redrawn.

## Future enhancements if desired

- More car-wash foam, decorations and winter missions
- Additional mini-games (traffic signs, a pretend navigation map)
- Optional child-friendly narration recorded by family
- Cloud backup only if knowingly chosen by the family (current default is private/local)
