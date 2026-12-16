# How the OpenBoa site works

The opening shelf carries OpenBoa’s line “Every limit has a shelf life.” One person can imagine a city in the light of a desk lamp. Building one takes the work of a city. The bridge and crane connect these two scales. The skyline asks what one person might dream of next with that reach. The scenes illustrate a future possibility and run locally.

## Routes

- Home at `/` opens on the shelf. The lamp and city have links at `/#lamp` and `/#city`.
- Approach at `/approach` follows the car from the bridge to the crane. Move sideways to position the crane. The caption opens an essay on how agents can work together on one person’s idea. The third section uses an example from the current rooftop.
- Vision at `/vision` sets the roof down, releases the slings and opens the view onto the surrounding city. Move sideways or press Left and Right to travel on the cable. Click or tap to hold a position. The caption opens the same essay in all three cities. It explores how one person’s dream can grow as it becomes real. Save city draws the current view and its six residents into a local PNG.

One mounted stage preserves the chosen floor, project and gesture state across the routes. Scroll, swipe vertically or use Up and Down. Left and Right operate the scene. The logo returns to the shelf. The menu links directly to every scene and switches between Day and Night. Sound starts off. Reduced motion jumps to the finished illustrations.

Light and Crossing remember the last landing in browser history. Their links stay the same. On Approach and Vision, the address records the chosen city and crane position. Vision also records the cable car view. The default address opens the garden with both controls centred. For example, `/vision?city=observatory&crane=0.7&view=0.7` restores the observatory. Appending `#read` opens the essay. The page replaces the current history entry after each gesture. Reloading and sharing a link require no account or stored session.

The installed Yogurt 2.0 package supplies the tokens, lockup, living avatars, Optical caption, controls and article accordions. The stage, the static articles and the descriptions for Approach and Vision share the copy in `src/lib/brand.ts`.

## The three rooftops

Steer the light across the shelf or aim the lamp at a landing. The upper, middle and lower bands lead to a garden, a concert hall or an observatory. Left and Right move between landings at the lamp.

The nearest available resident reacts first and the lead answers. The lamp crew follows in sequence. The builders meet at the bridge and two residents in the studio respond together before the roof rises. During each exchange the surrounding line work and other residents briefly soften into the paper. The lines return to full contrast at rest. The residents stay translucent throughout, including in Save city. The OpenBoa logo stays in the header.

Moving the crane changes the planting, pipe spacing or telescope angle. The skyline repeats these changes across the neighbouring blocks. Scroll back to aim the light again. Reduced motion shows the completed state directly. These interactions run locally in the page.

## Light and shade

Keep the background and six avatar pigments fixed. Use Yogurt neutral 500 for the Day illustration and 400 for Night. Text uses 600 and 200 respectively.

On the opening shelf, move the pointer or touch the illustration to steer the light. The highlights follow each object's curvature and the shadows move along the shelf. A sideways touch can turn and explore another row. A vertical swipe still advances to the lamp. Leave the shelf or lift the finger to restore the original print. Reduced motion applies the current light position directly.

Scroll while lighting the shelf to carry that light into the lamp. The live plate stays behind the shutters while the bright region curves towards the reflector. A single Swiss dot screen changes from the reflected patch to the projected beam. The horizontal position sets the arm's initial reach. The upper, middle and lower thirds of the shelf aim at the corresponding city landings. On touch, the last tap or sideways stroke survives a separate vertical swipe. Reversing the scroll retraces the fold. With reduced motion the selected landing appears directly.

The bottom arrow remembers the last deliberate pause of the light as the pointer crosses the other shelves. The shelf rules form the lamp arms. One slate lifts the blue resident onto the upper arm while the ledge under the green resident descends. The left and right buildings share one projection for both drawing and aiming.

On the next scroll the camera follows the lit landing. Starting at the flag, the beam bends into the crossing. Its upper edge gathers into the cable, its centre forms the hangers and its lower edge meets the route. The agents replace the dotted span with solid parts from both banks. Reversing the gesture unfolds those dots into the beam.

On the next scroll the car continues along a cable from the selected landing. The camera passes the last building on the bank and enters the next block. The car meets the crane rail. The crane picks up the top floor of the studio. Each landing has its own rooftop structure and lifting height. Horizontal movement controls the trolley while a vertical gesture changes the scene.

On the last scroll the trolley centres the roof and lowers it. The slings retract. A wider view shows the studio above the same masonry arches seen at the first crossing. The car continues on its cable over the roof. Its position steers the light on the arches and the relative movement of the skyline, ridges, sun and foreground. Reversing the scroll puts the room back on the hook and follows the car to its original stop.

Keep the Swiss dots registered to each surface, including the foliage, windows and arches. The screen and export share the same camera and geometry.

## Structure

- `src/app/layout.tsx` loads the fonts, global tokens and site identity. The root layout also serves missing pages.
- `src/app/(site)/layout.tsx` keeps one interactive stage mounted across the three pages. Each `page.tsx` supplies its own metadata and article as server-rendered HTML. Navigation and the full article remain available without JavaScript or a 2D canvas. The stage supplies the selected rooftop to the printed article and the interactive essay. Without JavaScript or a 2D canvas, the static article includes all three examples.
- `src/app/(site)/_components` contains the article, stage and controls. `site-stage.tsx` is the client boundary. Its hooks in `_hooks` connect the stage to navigation and register browser tools for its lifetime.
- `src/lib/site-pages.ts` defines each public page, its canonical address, sharing image and structured data. The sitemap and manifest use the same entries. `src/components/structured-data.tsx` serializes the site and page records.
- `src/features/shelf` contains the interaction and drawing code. It has no React or router dependency. The `slate` folder draws the shelf and its optical screen. The `scenes` folder draws the lamp, crossing, studio, skyline and PNG export.

### Navigation and drawing

- `scene.ts` defines the chapter links, projects, accessible announcements and address format. The address records the intended destination even while the drawing is still catching up.
- `timeline.ts` maps a continuous position to the caption, sound, bridge construction and cable car. The drawn and dragged car use the same trip in opposite directions.
- `shelf-light.ts` keeps the live light, last deliberate aim and resident response together. `director.ts` coordinates the frame loop and handoff to the lamp.
- `controls.ts` interprets the wheel, keyboard and pointer. It keeps each drag with the shelf light, car or skyline control until release or cancellation.

## Maintaining the build

The shelf tests import TypeScript directly in Node.js. Keep the Node.js major in `engines` and `@types/node` aligned with [the CI runtime](../../.node-version). Use the pnpm version from [package.json](../../package.json) to regenerate the lockfile. On a clean checkout, generate Next.js route types before checking TypeScript.

Update Next.js and `eslint-config-next` together. Keep React and React DOM on the same patch and check the UI SDK version against the one pinned by Yogurt. Run `pnpm install --frozen-lockfile --strict-peer-dependencies` and the checks below after a dependency update.

The [repository controls](security-20260813/spec.md) and [November dependency review](security-dependencies-20261117/verification.md) document past decisions. The [workflows](../../.github/workflows) define the current checks.

## Verification

Run the [local checks](../../README.md#verification). Then check the full sequence on desktop and touch, with motion enabled and reduced. Repeat the light and contrast checks in Day and Night.

1. Move the light across a vessel from either side. Dot centres should hold still while their radii change. Leaving the shelf or releasing a touch should restore the original shading. Reverse the first wipe and check the original shelf and pigments.
2. Aim at each row, then follow the light to its landing, lead resident, bridge slope, project and roof. Drag across the top row, lift and swipe up from the bottom. The lamp should keep the top landing. A deliberate hold on the bottom row should select the observatory. Repeat with the keyboard.
3. Aim at both banks of the miniature. At 1440 × 900, sample X 773 and 1160 at Y 470, 550 and 626. At 390 × 844, sample X 195 and 336 at Y 416, 481 and 542. The same three floors should respond on both sides. At 1200 × 859, pause at (535, 272) and cross the lower rows to the arrow. Both the arrow and immediate scroll should reach the garden.
4. Reverse during the zoom, construction, crane handoff and roof release. Check the cable, car and agents retrace their path without jumping. The six residents should stay translucent during each handoff. The rest of the scene should return to its original contrast.
5. Drag the crane to both extremes and compare the planting, pipes or telescope angle. Set the cable car position with a tap. Save the city and compare the exported image with the current view.
6. Preview menu destinations by pointer and keyboard. Close without navigating, change appearance twice and check the same canvas and artwork remain. Verify both reading buttons start their accessible names with the visible captions. Open each essay, expand a section, press Escape and follow the footer links. After using a footer link, Back must restore the open section and scroll position with its footer still in view, even with motion enabled. A fresh reading starts at the top. Back again must close it without repeating the same page.
7. Reload Light and Crossing after choosing the concert hall. Both should keep the middle floor. Copy an off-centre address and try reload, Back, Forward and a fresh tab. Check the selected project, controls and essay. Invalid values should restore the defaults. At 568 × 320 the menu footer and first paragraph must be reachable and social links must have 44 CSS pixel targets.
8. Disable JavaScript and follow all three navigation links. Check for a distinct heading and complete article on each page. Repeat with canvas unavailable. Confirm that all three examples appear in Approach. With the stage active, print each rooftop to A4 at 100% and compare its example with the open essay. Check for a single page with no trailing blank sheet. Check that missing pages have no stage.
