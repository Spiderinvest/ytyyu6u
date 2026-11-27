# Roblox-style story shorts — shot on the roblox-shorts engine

Videos in this folder are rendered in code with the `roblox-shorts` engine (three.js + headless Chrome + ffmpeg).
No Roblox Studio, no Blender, no external image generation: every place, every blocky character, every prop
and every sound is built by the engine.

## Test cut 01 — "My Grandma Can Summon CAKE!"

**File:** [`grandma-cake-test.mp4`](grandma-cake-test.mp4) (vertical 9:16, 720×1280, 26 s)

> My grandma can summon any cake she wants. She snaps her fingers. Poof. Cake.
> Dad asked for a salad. Grandma snapped. Cake. He asked again. She snapped. A bigger cake.
> At school my teacher said, "No cake in class." Grandma snapped under the desk. Cake.
> The principal ran in screaming, "Who brought the cake?" I said, "Bro, it's a teacher, not a bakery."
> So the principal made cake illegal. Grandma snapped twice. Cake. Cake.
> Then Mom walked in and said one word. "Mom." Grandma summoned one tiny cupcake.
> Comment what Mom should say next.

**Cast:** the kid narrator, Grandma, Dad, the teacher, the principal, Mom.
**Places:** the living room, the kitchen, the classroom — three furnished rooms, built procedurally.
**Structure:** premise → two proofs → three escalating encounters → deadpan roast → escalation → twist → comment call.

### How it was made
1. `story.json` — cast, three places, and a shot plan for every line (24 shots): each shot names the framing,
   the people in it, their faces and one visible action.
2. `node voice.mjs make` — the voice track, plus word-level timing and lip-sync data.
3. `node plan-scene.mjs story` — turns the plan into the scene the engine plays.
4. `node render.mjs stills` — storyboard stills, checked shot by shot before any video.
5. `node render.mjs video --res 720` — the picture, the voice, the score and the sound effects, mixed and mastered.

### Watching it here
GitHub plays `.mp4` files in the file view. If your browser blocks it, open the raw link:
`https://raw.githubusercontent.com/spiderinvest/ytyyu6u/master/shorts/grandma-cake-test.mp4`
