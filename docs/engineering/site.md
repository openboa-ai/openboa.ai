# How the OpenBoa site works

This is the interaction specification for the new illustration. The public pages still use the previous renderer.

The opening shelf carries OpenBoa’s line “Every limit has a shelf life.” One person can imagine a city in the light of a desk lamp. Building one takes the work of a city. The bridge and crane connect these two scales. The skyline asks what one person might dream of next with that reach. The scenes illustrate a future possibility and run locally.

## Light and shade

Keep the background and six avatar pigments fixed. Use Yogurt neutral 500 for the Day illustration and 400 for Night. Text uses 600 and 200 respectively.

On the opening shelf, move the pointer or touch the illustration to steer the light. The highlights follow each object's curvature and the shadows move along the shelf. A sideways touch can turn and explore another row. A vertical swipe still advances to the lamp. Leave the shelf or lift the finger to restore the original print. Reduced motion applies the current light position directly.

Scroll while lighting the shelf to carry that light into the lamp. The live plate stays behind the shutters while the bright region curves towards the reflector. A single Swiss dot screen changes from the reflected patch to the projected beam. The horizontal position sets the arm's initial reach. The upper, middle and lower thirds of the shelf aim at the corresponding city landings. On touch, the last tap or sideways stroke survives a separate vertical swipe. Reversing the scroll retraces the fold. With reduced motion the selected landing appears directly.

The bottom arrow remembers the last deliberate pause of the light as the pointer crosses the other shelves. The shelf rules form the lamp arms. One slate lifts the blue resident onto the upper arm while the ledge under the green resident descends. The left and right buildings share one projection for both drawing and aiming.

On the next scroll the camera follows the lit landing. Starting at the flag, the beam bends into the crossing. Its upper edge gathers into the cable, its centre forms the hangers and its lower edge meets the route. The agents replace the dotted span with solid parts from both banks. Reversing the gesture unfolds those dots into the beam.

## Navigation and drawing
- `scene.ts` defines the chapter links, projects, accessible announcements and address format. The address records the intended destination even while the drawing is still catching up.
- `timeline.ts` maps a continuous position to the caption, sound, bridge construction and cable car. The drawn and dragged car use the same trip in opposite directions.

Use Node.js 24.5.0 to match CI. Run `pnpm test:shelf` to check the chapter links, saved positions and announcements.
