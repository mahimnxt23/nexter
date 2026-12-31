# Nexter 3D showcase: design

Date: 2026-12-25. Status: approved; revised the same day after the owner reviewed the first prototype, and on 2026-12-27 (steady view, bedrooms, doors, neighbours, privacy). The owner accepted the realistic look on the second prototype and asked for bathrooms, proper kitchens, boundaries, smoother running and preloaders, which are now part of this design.

Items marked **(call)** are defaults that can still be changed.

## Intent

Nexter is a static page that shows six made-up houses. It becomes an interactive 3D property showcase and a **showpiece for the owner's portfolio**. It has two audiences:

- Visitors, who should want to keep exploring the houses.
- People judging the work (employers, clients, developers), who will look at the craft, the speed and the code history.

## Goals

- Every listed house can be explored from a drone view and from inside.
- The houses, trees and rooms look **realistic**. This is the main goal for the visuals.
- Motion explains something: where a house is, how its rooms connect, how light moves through it.
- No visible browser-default controls anywhere.
- Fast and usable on ordinary phones.
- Clean history: small, working commits that are easy to debug.
- Hosted on Netlify, with GitHub Pages retired afterwards.

## Non-goals

- Real listings, accounts, payments, a CMS or a backend.
- VR, or free first-person walking with collisions.
- Sound, translations, or a light/dark theme for the interface.

## Anti-goals

- A blank or frozen screen while something loads, or a loader that hides content that is already there.
- Scrolling that feels hijacked: the visitor can always scroll on or skip.
- Six recoloured copies of one house, or six houses in the same kind of setting.
- Anything that reads as a cartoon or a toy.
- Implying real press coverage or real properties.

## Approaches considered

| Approach | Trade-off |
|---|---|
| A. Stylised miniatures modelled in code | Full control and small downloads. Chosen first, then rejected by the owner on seeing it: not realistic enough. |
| **D. Realistic houses modelled in code, with pre-rendered rooms (chosen after the first prototype)** | Keeps control of plan, drone and light. Uses photographed materials and scanned plants and furniture outside, and path-traced 360° pictures inside. Larger downloads, and rooms must be rendered again when a house changes. |
| B. Ready-made 3D models | Potentially more realistic, but they vary in style and licence, and often have no interior. |
| C. AI-generated drone videos | Closest to footage, but visitors can only watch, and it needs a paid tool. |

## Stack

| Part | Choice | Why |
|---|---|---|
| App | React 19 + TypeScript (strict) | Required by the 3D library; typed house data |
| Build and pages | Vite + React Router framework mode, `ssr: false`, every route pre-rendered | Real HTML for each house link; static output for Netlify |
| 3D | three.js, React Three Fiber 9, Drei | Scenes as components; camera controls and loaders included |
| 3D effects | `@react-three/postprocessing` | Subtle bloom and depth, on capable devices only |
| Animation | GSAP with ScrollTrigger (`@gsap/react`) | Scroll-linked camera and page motion. Free under GSAP's own licence, not MIT |
| Shared state | Zustand | Page controls and the 3D scene read the same state |
| Form controls | React Aria Components, styled entirely by us | Keyboard and screen-reader behaviour without a default look |
| Styling | Sass modules using `@use`, design tokens as CSS variables | Keeps the existing Sass and ends the `@import` warnings |
| Tests | Vitest, Playwright, axe | Logic, real-browser journeys, accessibility |
| Hosting | Netlify | Static hosting and a preview for each pull request |

Compatibility: React Three Fiber 9.8 requires React below 19.4, so React is pinned to a compatible 19.x range. React Router 8.5 needs Node 22.22 or newer; Netlify's Node version is set in the repository. A lockfile is committed, so `package-lock.json` leaves `.gitignore`.

## Visual direction

Drone footage of real places. Each house stands in its own landscape at full scale, in natural light, with deep navy and gold for the interface.

- **Blueprint opening, realistic result.** Each house first appears as a line drawing on a navy grid, then turns into the finished house from the centre outwards. "Draw it again" replays it.
- **Outside:** photographed materials, a physical sky, soft contact shadows, and a few scanned trees rather than many simple ones.
- **Inside:** each room is a path-traced 360° picture, rendered from the same model for day (curtains open) and for dusk (curtains closed). The time slider blends the two, and the curtains slide across the windows in between. The visitor can look around and zoom, but not walk. Fires burn live: moving flames are drawn over the picture, behind a mask of whatever stands in front of the hearth.
- **Whole home, roof off** stays live 3D.

- Colours: existing gold `#c69963` and `#b28451`, navy `#101d2c`, off-white `#f9f7f6`.
- Type: existing Josefin Sans (display) and Nunito (text), self-hosted. Normal text uses a readable weight rather than today's 300.
- The name is kept; the logo is redrawn.
- All page imagery is original: renders of our own 3D houses and illustrated portraits. No photos from the old site are carried over.

## Pages

### Home (`/`)

1. **Opening.** Headline, one button and a slowly turning globe with a pin for each home. A short preloader covers the page until the globe is turning, so nobody sees it stand still and then start. The globe can be turned by dragging.
2. **Homes.** Every home is a card with its picture, place, facts and price. Pointing at a card shows the home at dusk. Filters: country (dropdown), minimum rooms (stepper), price (two-handle slider), favourites only (tick box). No matches shows a message and a reset button.
3. **Why Nexter.** The six existing feature topics, with real copy.
4. **Story.** Renders of our own houses layered with depth.
5. **Realtors.** The three existing names with illustrated portraits; each is assigned two houses.
6. **Gallery.** Renders of the houses and rooms with a custom full-screen viewer.
7. **Footer.** Navigation, plus "Portfolio project. All properties and people are fictional."

The BBC, Forbes, TechCrunch and Business Insider logos are removed.

### Flight to a home

Choosing a card or a pin starts the flight: the page fades, the globe turns and drops through the clouds, and the home is drawn as a blueprint before it becomes real. Later flights are faster, and a home already seen in the same visit skips the drawing. A skip button is always there. "All homes" and the browser's Back button play the arrival in reverse: the house turns back into its drawing (only if it was drawn on the way in), the camera rises through the clouds, the globe draws away, and the first page fades in at the top as the globe settles. This can be skipped too. From inside a room, the picture first fades to the outside view. A shared link to a home opens that home without the globe.

### House (`/homes/<slug>`)

A large 3D stage with a tab for each view:

- **Drone.** The flight ends at one good view of the home and stays there. Nothing turns by itself: automatic movement kept the graphics chip busy and caused stutter. Dragging, pinching or using on-screen buttons moves the view, a short hint says so once, and "Reset view" returns to the start. The camera cannot go underground or through the house, and a neighbouring house fades out when the camera comes too close to it or looks through it.
- **Inside.** The roof lifts away and a floor selector shows one storey at a time. Choosing a room, from the list or in the scene, moves the camera to a fixed viewpoint where the visitor can look around.

A **time-of-day slider** (dawn to night) works in Drone and Inside. It changes the sun, sky, shadows, window lights and curtains.

Below the stage: price, country, rooms, bedrooms, area, description, featured rooms, realtor, favourite button, booking button, and previous/next house.

### Book a viewing

A panel opened from a house page, with name, email, preferred date, preferred time, "video tour instead" tick box and message. **(call)** It is a demonstration: it validates, animates a confirmation and **sends and stores nothing**, and says so before submission. This avoids collecting personal data for viewings that cannot happen.

### Not found

A small empty plot with a link back to the homes.

## The six houses

Facts stay as they are on the current site. Featured rooms are the ones modelled inside; the largest houses do not model every room, and the page says "featured rooms". **(call)**

| House | Slug | Facts | Must be recognisable by | Featured rooms |
|---|---|---|---|---|
| Beautiful Family House | `family-house` | USA, 5 rooms, 325 m², $1,200,000 | Two overlapping front gables, dark roof, grey siding, two garage doors, yellow front door | Living, kitchen, main bedroom, bathroom, child's room, garage |
| Modern Glass Villa | `glass-villa` | Canada, 6 rooms, 450 m², $2,750,000 | Round plan, stacked circular roofs, full glass ring, wraparound balcony | Lounge, kitchen, dining, bedroom, bathroom, study |
| Cozy Country House | `country-house` | UK, 4 rooms, 250 m², $850,000 | Honey-coloured stone gable, slate roof, timber porch, curved gravel drive | Living, kitchen, reading room, bedroom, bathroom |
| Large Rustical Villa | `rustical-villa` | Portugal, 6 rooms, 480 m², $1,950,000 | Timber cladding, stone piers, open timber truss, long pool | Great room, kitchen, main bedroom, bathroom, guest room, pool terrace |
| Majestic Palace House | `palace-house` | Germany, 18 rooms, 4230 m², $9,500,000 | Yellow façade, corner towers with steep dark roofs, arched windows, hedges | Entrance hall, ballroom, dining room, kitchen, library, royal bedroom, green bedroom, tower bedroom, bathroom |
| Modern Family Apartment | `family-apartment` | Italy, 3 rooms, 180 m², $600,000 | White volumes, black frames, glass balcony, pool terrace above the sea | Living, kitchen, bedroom, bathroom, poolside |

**Surroundings.** No two houses share a setting, and not every house has trees around it. All six are built in the prototype.

| House | Setting |
|---|---|
| Cozy Country House | Edge of a village: a lane, nine stone neighbours, a church, dry-stone walls, fields beyond |
| Modern Family Apartment | Coast road with pavements, parked cars and neighbours in the same row, screened pool, sea |
| Beautiful Family House | Suburban street with neighbours, driveways and a basketball hoop |
| Modern Glass Villa | Lake shore with a jetty and mountains |
| Large Rustical Villa | Dry hillside with vines, a dirt track and a long pool |
| Majestic Palace House | Formal gardens, fountain and a gravel avenue |

**Every home has** a kitchen that reads as one (cooker, hood, sink with tap, fridge, tiled wall, things in use on the worktop), at least one bathroom, and a boundary with a gate that suits the place: dry-stone walls in the Cotswolds, rendered walls with timber slats on the Italian coast. The largest houses may have more than one bathroom; one is shown. **(call)**

**Doors.** Every bedroom and bathroom has a real door with a frame and handles, standing ajar.

**Windows and curtains.** Every window of a lived-in room, on every floor, has curtains or a blind; garages do not. They are open by day, close as the lamps come on (about 17:45 to 19:15) and open again after sunrise (about 5:45 to 7:00), in the outside, plan and room views alike. They glide when the time jumps, and closed fabric glows softly from outside. Lit windows of neighbouring houses close too. Light may only enter a room through a window the visitor can see in that room.

**Bedrooms.** The number of bedrooms is shown with the other facts wherever a home is listed. Cozy Country House and Modern Family Apartment have one each, the palace six and the others two.

**Plants and water.** Shrubs, hedges and clipped trees are clusters of real leaves over a dark core, built in the visitor's browser from a list of places. The palace fountain is drawn on the graphics card. Fires and water hold still when the visitor prefers reduced motion.

**Neighbours.** No home stands alone. Neighbouring houses use the same materials and care as the home, with real windows, chimneys, gardens and walls, but are never entered. They stand along the same road as the home. Dry-stone walls are about 1.35 m high and the rendered Italian walls about 2.45 m. A pool is always screened: closed boards to 2.7 m, a tall hedge toward the nearest neighbour, frosted glass on the open side, and no neighbour's window facing it. A script checks the sight lines from the road, the neighbours' windows and the open side.

**Quality bar (call).** The first house sets the standard: recognisable from the drone view without its name, furnished featured rooms, no visible gaps or flickering surfaces, and convincing light at dawn, noon, dusk and night. If scope must shrink, cut in this order: gallery effects, story depth, palace rooms beyond three. Drone and Inside views for all six houses are never cut.

Houses are assembled from a shared kit (walls with openings, windows, roofs, stairs, furniture, trees), but each has its own plan, outline, materials and surroundings.

## Structure

- **House data:** one typed file per house with facts, copy, room viewpoints and flight path. Pages and 3D both read it.
- **3D kit:** reusable building parts with no knowledge of pages.
- **Houses:** one component per house, built from the kit and loaded only when needed.
- **Stage:** a single canvas that survives page changes, so the camera can fly from the globe into a house. It owns camera, light and quality level.
- **Interface kit:** button, dropdown, tick box, slider, stepper, date picker, tabs, text field, dialog, tooltip.
- **Pages:** combine the above.

House links, the selected view, the room and the filters live in the URL, so they can be shared and the Back button works. Favourites are kept in the browser's local storage.

## No browser defaults

All controls, focus outlines, validation messages, scrollbars, text selection and tooltips are custom. No `alert` or `confirm`, and no native validation bubbles. A library may keep a visually hidden native input for accessibility. The normal mouse cursor stays, because replacing it harms usability. **(call)**

## Accessibility and fallbacks

- Everything done in 3D can also be done with labelled buttons and lists.
- Target WCAG 2.2 AA; full keyboard use; visible focus.
- **Reduced motion:** no globe flight, drawing or parallax; views change with a short fade.
- **No WebGL, a lost 3D context or a failed load:** a still render of the house and all information remain, with a retry button where retrying can help.
- **No JavaScript:** pre-rendered text, images and links are readable.

## Performance targets

Measured on a production build with a mid-range phone profile:

- Largest Contentful Paint under 2.5 s; layout shift under 0.1.
- The first page needs only the globe: its code and pictures load during the preloader. The files of a home wait until a visitor shows interest in it.
- JavaScript before 3D: at most 180 KB compressed. 3D code: at most 500 KB compressed. Models and textures for one house are loaded after that, with a budget set in phase 3 from the prototype's figures. Each room picture is 300 to 600 KB and loads only when the room is opened.
- 60 frames per second on a typical laptop and at least 30 on a mid-range phone.
- The frame-rate figures are goals tested on the owner's own phone at the phase 3 review. The other houses do not start until the first one runs smoothly there. **(call)**
- Three quality levels, chosen from measured frame rate, adjusting resolution, shadows, effects and vegetation.
- House geometry is prepared before publishing and shipped as compact files, so the browser only downloads and shows it. No step may freeze the page while the visitor is moving around.
- No file the page loads may use an ending or type that download managers grab, such as `.bin`, `.gz`, `.zip`, `.mp3` or `.mp4`. Internet Download Manager took the prototype's `.bin` house files, and the page could not start. House files use their own `.home` ending and content type, also set on Netlify, and a check in the build rejects the known endings.
- Rendering stops when nothing moves (moving water is redrawn at a low rate), the stage is off screen or the tab is hidden.
- Images are AVIF/WebP in suitable sizes.

## Preloaders

- **First page:** the house drawing covers the page, with real progress, until the globe runs smoothly. The page then opens as the globe swings into place. On a slow line it opens after 10 to 15 seconds with a still picture of the globe, and the live globe takes over later. If the 3D fails, the page opens with the still picture straight away.
- **Shared link, or a home chosen before the 3D is ready:** a house is drawn line by line as real download progress arrives, with a short text saying what is happening.
- **Flying to a home:** nothing heavy runs while the globe moves; only files arrive. If the home is not ready when the globe has turned to it, the globe stands still with a pulsing ring and a thin progress line while the home is prepared, then the dive starts.
- **Rooms:** a small preview appears first and sharpens; the small house drawing shows only while it is still loading.
- A failed load says so and offers a retry.

## Assets and credits

- Materials, plants and furniture: Poly Haven, CC0.
- Earth pictures: NASA Blue Marble and night lights, public domain; NASA is credited and its logo is not used.
- Room pictures: rendered by us with Blender Cycles. Blender, the render scripts and the original downloads are not in the repository.
- Sources are listed in the README.

## Testing

- **Unit:** filters, URL state, house data completeness, time-of-day values, quality selection, form validation.
- **Browser:** browse, filter, open a house, each view, choose a room, book; also with keyboard only, reduced motion and WebGL disabled.
- **Accessibility:** automated axe checks on each page, plus a manual keyboard pass.
- **Visual:** screenshots of each house reviewed at four times of day.

Lint, types, unit tests and the build must pass before each merge.

## Delivery and history

Each phase is one branch and one pull request, merged with a merge commit so individual commits stay visible.

| Phase | Result |
|---|---|
| 1. Foundation | New app, tokens, checks, house data; Netlify connected so every later phase has a preview link |
| 2. Interface kit | All custom controls |
| 3. First house | Globe, blueprint opening, and Cozy Country House with Drone, Inside and time of day. **Owner reviews before phase 4** |
| 4. Remaining houses | Five houses, at least one commit each |
| 5. Pages | Homes on the globe, other sections, booking |
| 6. Polish | Fallbacks, performance, accessibility, sharing images, README |
| 7. Launch | Netlify production site live; then GitHub Pages turned off |

Commit rules:

- One purpose per commit, with a message that says what changed.
- Every commit builds, so `git bisect` can locate a fault.
- Dependency, refactoring and feature changes are separate commits.

**First preview (2026-12-28):** the owner asked to publish the prototype before the full build. It lives in `prototype/` on `main` and is published by Netlify at `nexter-3d.netlify.app`. The original site stays untouched at the root for reference. GitHub Pages was turned off the same day, with the owner's approval.

GitHub Pages publishes the root of `main`, so merging phase 1 would break the live page. Phases 1 to 6 therefore merge into a long-lived `showcase` branch, and `main` keeps the current site until launch. **(call)** This is a deliberate exception to the few-branches rule.

**New look and hosting (2026-12-31):** the site is built locally and uploaded ready-made to Netlify, `nexter-3d.netlify.app`. A copy on Vercel was online for a short time and was taken down the same day. The first page, the preloader and the panel beside a home were redesigned:

- **Colours:** chalk `#edf1f3` for panels and the list of homes, ink `#10263f`, slate `#4c6176`, night `#02060c`, and sun yellow `#ffb81f` only for what can be acted on. **Type:** Archivo in two widths.
- **First page:** the question "Where would you like to live?" above a list of the seven places. Pointing at one turns the globe to it and opens its picture on the pin.
- **List of homes:** pointing at a picture slides the evening in; leaving it slides the day back.
- **Loading:** a house is drawn on the edge of the world while the sun rises behind it with the real progress.
- **Beside a home:** one panel with the facts, three views (outside, ground floor, upper floor) and a picture on the door of every room. It folds away. The view moves aside so nothing important lies behind it. On an upright phone it is a sheet at the foot.

This replaces the navy and gold look and the typefaces named earlier in this document.

## Needs the owner's approval at the time

- Connecting the Netlify account (end of phase 1) and choosing the site name or domain.
- Merging `showcase` into `main`, and turning off GitHub Pages.

## Left to the builder

Exact geometry, easing and timing; furniture; copy wording; file names; minor layout decisions within the visual direction.
