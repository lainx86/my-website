# The Compass Mark · Art direction

**Agreed direction** · An interactive manuscript opens into two painted spaces and returns to paper. The visitor directs the camera by scrolling. The primary goal is to tell a story about Feby’s curiosity as a software engineer. A memorable journey takes priority over reaching Contact quickly.

The [storyboard](STORYBOARD.md) is the first proposed staging of that idea. The [visual edition](The-Compass-Mark-Storyboard.pdf) shows framing and source details. Distances, crops and camera paths can change during prototyping.

**Direction after Phase 6** · A transition should remain understandable with opacity changes turned off. Carry a visible action across each cut. Feby approved following a column cell to Dürer’s dividers, measuring ink and setting the Journal title. Keep the selection and order of projects editable. Design the entrance and exit around features shared by every project. The [cinematic audit](CINEMATIC_AUDIT.md) and [visual studies](cinematic/Storyboard-Studies.pdf) explore how to stage these decisions.

## The question behind the journey

> I write software to understand how things work, and how they might work better.

This line comes from [Feby’s introduction](../src/profile.ts). Give it a visible counterpart in every chapter. First we notice the gap above a cup. Later we trace a delivery attempt, a disappearing database column and the letters in a painting. By the time we enter Raphael’s hall, the visitor has seen how Feby looks closely at a problem.

The name refers to the small hole left by a pair of dividers. One lapis point carries the viewer’s attention. It moves from the compass to the space between two fingers, a missing delivery, a pen stroke, a measuring tool, a counting hand and the period in *Let’s get in touch.* Let it disappear when the painting itself directs the eye.

## Three ways to frame a scene

| State | What fills the frame | Camera and typography |
| --- | --- | --- |
| Manuscript | Ivory paper, a cropped plate, hairline geometry, an occasional note in the margin | Hold a stable reading position. Give the name or current heading room to lead. |
| Transition | A detail shared by the outgoing and incoming compositions | Keep that detail in the same screen position while the surroundings change. Move the text clear before entering depth. |
| Immersion | The prison in David’s painting or the hall in Raphael’s fresco extends beyond the viewport | Let perspective, occlusion and the original palette carry the image. Keep navigation legible and reachable. |

The first room rewards inspection. The second is the climax. Between them the hands resolve into the waterfront in Vermeer’s *View of Delft*. The interrupted route across the harbour continues from the pen in *A Lady Writing*. Projects demonstrate their behavior, the column opens into a diagram and the Journal gives the eye a rest. Reserve the full disappearance of the paper for those two rooms.

**Selected works.** The writing desk leads into an open volume with an oxblood binding, an ivory text block and a narrow ribbon. The left page holds a title and an account of the work. The right page holds a framed illustration. Turning the illustration over reveals the next account on its reverse. Keep the book on the surrounding paper and use the existing serif, lapis marks and small print throughout. A new project receives the same treatment from its own cover and metadata.

The last essay asks what happened to Socrates. Find him alive in Raphael’s hall, counting an argument on his fingers. Let the ink of his name grow into a drawing and let the drawing take colour. Pull back to show the conversation around him. Move close enough to see Plato’s finger pointing up and Aristotle’s hand reaching out. As the colour gives way to hatching again, carry those gestures into the two halves of the invitation. The red line rises, the lapis line answers and leaves the final period. [Review the sequence](evidence/conversation/README.md).

## Use the site’s existing materials

The implementation lives in [global.css](../src/styles/global.css). The values below describe the current palette.

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#faf9f4` | Page field, negative space and the paper revealed under the fresco |
| `--parchment` | `#f0ede4` | Quiet plate backgrounds |
| `--ink` | `#20211d` | Main text and drawn outlines |
| `--graphite` | `#575b53` | Supporting copy and construction marks |
| `--line` | `#c8c7bb` | Fine diagram details and existing header or footer rules |
| `--blue` | `#263f83` | The tracking point, links, focus and selected details |

- **Type.** Set names, headings and prose in EB Garamond. Use its italic for emphasis. Set annotations, dates, folio numbers and the live character field in IBM Plex Mono. Keep important words selectable and readable at normal zoom.
- **Page.** Use generous margins and asymmetric type and image placement. Leave the space between chapters open. Preserve the small folio and quiet masthead. The contact seal, header and tab share Vermeer’s transparent portrait.
- **Painting.** Work from traceable reproductions. Preserve the brushwork, expressions, anatomy and original spatial relationships. Any newly visible background created for camera travel should be recorded as reconstruction.
- **Geometry.** Give every line a job. A radius measures the hand study, a loop shows a delivery retry, an underline finds the speaker. Keep technological effects out of the foreground when the painting can tell the story.
- **ASCII.** Let the forms dissolve at their edges, then become legible again. Match character density to light and shadow. Protect eyes, fingers and the small area of paper between fingertips.

## Directing the camera

Choose the focal detail before choosing a move. In 01.3 the viewer looks at air between the hand and cup. In 02.1 that same patch of screen contains the gap in Michelangelo’s gesture. The visitor should follow the gap without having to search for it again.

Use real changes of viewpoint for stairs, walls and arches. Keep people in shallow layers where the source supplies a single view. Shorten the path if the angle reveals the edge of a figure. Avoid stretching a face or moving a painted limb like a puppet.

Allow the visitor to stop at a composition or reverse through it. Add distance when a new detail, relationship or reading interval earns it. Keep the scroll input responsive. Hold the camera still while someone reads a bio, contribution, project summary or article title.

## Editorial choices

- Keep the opening identity and role visible without a loading ritual. Keep the writing personal, concrete and in English. The Indonesian scene names in the storyboard are production notes.
- Make project and journal titles the links. Keep the résumé in Contact and the PDF download on the résumé page. Leave out repeated “Explore project” and “Download résumé” prompts.
- Use the existing artwork as the starting point. Give every project a still plate. The reader turns the page while its image stays fixed on the paper. The last study gives way to a rush of architectural sketches. Follow the paper into its binding. As the seam tears, the fragments become type and build the column from the foot up. The reader sees the structure that supports the work. Dürer’s dividers measure a character on the way to Journal. The interrupted route repeats the space between the fingers. Piranesi and the Vitruvian figure remain possible references without assigned scenes.
- On small screens, reframe around the gesture and place text below the image when needed. Preserve the story in still compositions for reduced motion and for devices that cannot render the camera sequence.

For a visual review, freeze a frame at each chapter boundary. Identify the detail that draws the eye, the connection to Feby’s work and the next movement. Check that the same connection survives in reverse and in a narrow crop.
