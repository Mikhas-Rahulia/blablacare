# BlaBlaCare

**BlaBlaCare** is an MVP concept that blends community ride-sharing (BlaBlaCar-style) with on-demand mobility (Uber-style) for daily commutes in **Kraków, Poland**. The demo shows how neighbors can share trips, earn and spend **Carma** points, split fares, and ride more safely — without violet UI chrome.

> Not affiliated with BlaBlaCar or Uber. Front-end prototype only — no backend, live APIs, or production data.

## What it does

BlaBlaCare connects people who travel the same routes. Drivers and passengers publish **one-time or recurring** trips between Kraków locations. Others browse, filter, and join. Motivations are explicit: lower emissions, kindness rides, **women for women** safety, or **50% Uber fare split** when two passengers match the same route.

### Carma economy

- **Earn** Carma by driving, hosting kindness rides, completing eco trips, ride swaps, or Uber split matches.
- **Spend** Carma to book seats, subsidize Uber fares, unlock women-safe priority matching, or reserve recurring slots.
- Balance and history are shown in the header and on the Carma tab (demo starts with 320 Carma for testing).

### Women for women

Rides can be tagged for verified women riders only. The UI explains that preferences would sync from Uber women-only settings in a full product — here it is demonstrated as a filter and ride tag.

### Ride swap

Two commuters alternate roles: one drives on day one, the other on day two, on the same route (e.g. Kazimierz → AGH Campus). The swap tab includes a visual schedule and a form to propose a recurring pattern.

## Mobile screenshots (Samsung Galaxy S26 Ultra)

Captured with **true mobile browser emulation** — `isMobile`, touch, mobile user agent, 412×891 CSS viewport, 3.5× DPR (1440×3120 physical) — not a resized desktop window.

| Browse rides | Women for women filter |
|:---:|:---:|
| ![Browse rides](docs/screenshots/mobile/01-browse-rides.png) | ![Women for women filter](docs/screenshots/mobile/02-browse-filters-women.png) |

| Create ride | Ride swap |
|:---:|:---:|
| ![Create ride](docs/screenshots/mobile/03-create-ride.png) | ![Ride swap](docs/screenshots/mobile/04-ride-swap.png) |

| Carma dashboard |
|:---:|
| ![Carma dashboard](docs/screenshots/mobile/05-carma-dashboard.png) |

## Tech stack

- Static HTML, CSS, JavaScript (no framework)
- [Playwright](https://playwright.dev/) for mobile screenshots (`npm run screenshots`)

## Run locally

Open `index.html` in a browser, or:

```bash
npx serve .
```

Then visit http://localhost:3000

Regenerate mobile screenshots:

```bash
npm install
npm run screenshots
```

## Project structure

```
index.html          Main app
styles.css          Layout & theme (teal/orange, no violet)
app.js              Demo data & interactions
scripts/            Screenshot automation
docs/screenshots/   Mobile captures for README
```

## License

Demo / educational use. Add a license if you fork for production.
