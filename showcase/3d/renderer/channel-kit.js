// channel-kit.js — the upgrade pass for all 7 channels.
//
// Each channel has its own next-video script and its own identity:
//   emotion      the feeling the story ties to (named in the hook in the first second)
//   narrator     the channel's own narrator opening line
//   signature    the channel's visual stamp (shape + label)
//   mascot       the recurring character that appears in every video
//   detail       the small visual detail planted in the first 10 s and paid off in the last 3 s
//   test         Blitz Labs only: raw test number next to the result number, with the number in the title
//   script       a full ready-to-render story that follows the new rules
//
// Kept apart from channels.js so the scripts can be read and edited like copy, not code.

export const CHANNEL_KIT = {
  sticklabs: {
    name: 'Sticklabs',
    emotion: 'Embarrassment',
    narrator: 'Sticky here. One small rule a day.',
    signature: { label: 'MARKER HEX', shape: 'hex', color: '#e79c4b', accent: '#191811' },
    mascot: { name: 'Sticky', role: 'the marker cat', icon: 'cat', color: '#191811', accent: '#e79c4b' },
    detail: {
      name: 'red star sticker',
      payoff: 'The red star sticker is still on the tin.',
      icon: 'star', color: '#e8452c', accent: '#fff3dd',
    },
    endQuestion: 'Would you climb the box again, or would you ask for help?',
    script: `The most embarrassing thing in my house is the red star sticker on the biscuit tin. It broke my fall, and it broke my pride. I tried to climb the tall box for one last biscuit. The box tipped, the lamp swung, and I slid across the floor like a wet mop. My sister walked in and she saw everything. She looked at the empty tin, then at me. I wanted to hide in the kitchen. The red star sticker was stuck to my tail. I ran to the door, but the door was locked. I crawled under the table while she laughed. Then I heard the lid pop open. One biscuit was left. I climbed the chair, reached for it, and fell again. My sister caught the tin and put it on the top shelf. I stared at the red star sticker on the side. It was still there, smiling at me. Would you climb the box again, or would you ask for help?`,
  },
  blitz: {
    name: 'Blitzstudios',
    emotion: 'Fear',
    narrator: 'Byte here. New prototype, new broken rule.',
    signature: { label: 'NEON RING', shape: 'ring', color: '#3df0ff', accent: '#ff3c9c' },
    mascot: { name: 'Byte', role: 'the neon lab bot', icon: 'bot', color: '#3df0ff', accent: '#ff3c9c' },
    detail: {
      name: 'cyan crack on the button',
      payoff: 'The cyan crack is now on my hand.',
      icon: 'chip', color: '#3df0ff', accent: '#07101f',
    },
    endQuestion: 'Are you brave enough to press the button, or would you take the stairs?',
    script: `Fear made me press the broken elevator button, and I still regret it. The elevator button had a cyan crack, and the lobby lights cut out as the doors opened. A neon ring spun above the floor display. I stepped in, and the elevator dropped forty floors in one second. My phone flew out of my hand. The walls flashed red, then blue, then green. Something scratched the door from outside. I pressed every button at once. The elevator stopped, and the doors opened on a mirror of the lobby. My shadow was one frame late. It waved while I stood still. The cyan crack on the elevator button was now on my hand. I ran for the stairs, but the stairs went back up to the same floor. That is when I saw the prototype sign. Every day a new prototype opens. Every day one rule breaks. Today the rule is gravity. The doors closed on my shadow. The cyan crack glowed on my hand one last time. Are you brave enough to press the button, or would you take the stairs?`,
  },
  blitzlabs: {
    name: 'Blitz Labs',
    emotion: 'Fear',
    title: 'Raw Test 23% vs Result 94%: One Throw',
    test: { label: 'ONE THROW', raw: '23%', result: '94%' },
    narrator: 'Bolt here. One puzzle, one real number.',
    signature: { label: 'TEST GRID', shape: 'grid', color: '#b7ff3a', accent: '#1d3a2b' },
    mascot: { name: 'Bolt', role: 'the lab bot', icon: 'bolt', color: '#b7ff3a', accent: '#1d3a2b' },
    detail: {
      name: 'bent red paperclip',
      payoff: 'The bent red paperclip is still in my pocket.',
      icon: 'clip', color: '#ff5a4a', accent: '#1d3a2b',
    },
    endQuestion: 'Would you trust the first number, or would you test it again?',
    script: `Fear made my hands shake, but the raw test said 23 percent and the real result said 94 percent. Raw test: one throw, ten cups, only 23 percent hit. Real test: the same throw, different angle, hit 94 percent. I set the cups on the lab table and put the red paperclip on the rim as my marker. The first throw bounced off the table and hit the floor. The second throw climbed the wall and landed in the last cup. I did not touch the cups. I only moved my feet. My partner checked the camera twice. The number on the screen stayed at 94. We tried it again with the camera on my feet. The result went up to 97. The red paperclip was still on the rim, bent from the first miss. I put it in my pocket. The test was not luck. It was the angle nobody measured. Would you trust the first number, or would you test it again?`,
  },
  historycaps: {
    name: 'HistoryCaps',
    emotion: 'Guilt',
    narrator: 'Professor Quill here. One strange true day, from the archive.',
    signature: { label: 'ARCHIVE SEAL', shape: 'seal', color: '#ffc078', accent: '#6f4b2a' },
    mascot: { name: 'Professor Quill', role: 'the archive owl', icon: 'owl', color: '#6f4b2a', accent: '#ffc078' },
    detail: {
      name: 'brass compass with red glass',
      payoff: 'The brass compass still points the wrong way.',
      icon: 'seal', color: '#ffc078', accent: '#1b120b',
    },
    endQuestion: 'Do you think he should have told the truth sooner?',
    script: `Guilt followed a young sailor home from the sea, and it waited on his desk for forty years. In 1711, a ship left port with a brass compass and a red glass that did not match the stars. The captain saw the wrong north, and the crew saw the rocks. The ship turned back with a cracked mast and half its cargo. The sailor kept the compass as proof. Every night he polished the red glass and wrote the same letter again. He never mailed it. The storm took the ship, but it did not take his secret. Years later, his grandson found the letter under the floor. The brass compass still pointed the wrong way. The town read the letter aloud in the square. People cried, then they laughed, then they finally understood. One small lie on a ship can steer a whole life. Do you think he should have told the truth sooner, or did the silence teach a bigger lesson?`,
  },
  ahapop: {
    name: 'AhaPop',
    emotion: 'Embarrassment',
    narrator: 'Pip here. One pop fact, turned up loud.',
    signature: { label: 'POP BURST', shape: 'burst', color: '#ff2f95', accent: '#ffd93d' },
    mascot: { name: 'Pip', role: 'the pop bubble', icon: 'bubble', color: '#ff2f95', accent: '#ffd93d' },
    detail: {
      name: 'tiny blue star sticker',
      payoff: 'The tiny blue star sticker is still on my lunch box.',
      icon: 'star', color: '#3d7dff', accent: '#fff8e8',
    },
    endQuestion: 'Would you have admitted the guess, or changed the subject?',
    script: `Embarrassment has a sound, and it is the tiny blue star sticker on my lunch box. I told everyone at the table I knew why popcorn pops. I was so sure. Popcorn pops because water inside the kernel turns to steam. The steam pushes until the shell bursts. I said that in front of the whole class. Then the teacher asked how much water. I guessed 50 percent. The answer was about 14 percent. My face turned the same color as my blue star sticker. I tried to save it with a joke. Nobody laughed. Then the science club showed me a slow-motion video of a kernel. The blue star sticker was on the projector corner. The kernel really did turn inside out like a tiny cloud. I wrote the real number on the board: about 1 drop of water per kernel. The class clapped. So here is the pop fact: it is not air, it is water. Would you have admitted the guess, or would you have changed the subject?`,
  },
  weretheywrong: {
    name: 'Were They Wrong?',
    emotion: 'Guilt',
    narrator: 'Judge Cleo here. Two sides, one scale, your verdict.',
    signature: { label: 'VERDICT SCALE', shape: 'scale', color: '#ff5a4a', accent: '#6fb7ff' },
    mascot: { name: 'Judge Cleo', role: 'the verdict judge', icon: 'judge', color: '#6fb7ff', accent: '#ff5a4a' },
    detail: {
      name: 'gold key on red string',
      payoff: 'The gold key on the red string was in my pocket all along.',
      icon: 'key', color: '#ffd23f', accent: '#ff5a4a',
    },
    endQuestion: 'Should I have been forgiven, or was the lie too big?',
    script: `Embarrassment made me hide the gold key on the red string, and I have carried the guilt for a week. My sister lost her house key before her exam. I found it in my coat pocket. I said nothing. The gold key on the red string was right there on the hook. I told her the door was broken. She climbed the back window in the rain. I sat at the table and said I did not see the key. She missed the bus. The weight on the scale was not the key. It was my silence. The next morning, the key was on her desk with a note that said sorry. She looked at me, then at the red string. I could not lie again. I told her I found it in my pocket. She said the worst part was not the key. It was the three days of lies. The gold key on the red string sat between us on the table. So, were they wrong? Tell me below: should I have been forgiven, or was the lie too big?`,
  },
  bloxtales: {
    name: 'BloxTales',
    emotion: 'Fear',
    narrator: 'Blox here. In this world, one small thing always comes back.',
    signature: { label: 'BLOX BRICK', shape: 'brick', color: '#e8452c', accent: '#c9a464' },
    mascot: { name: 'Blox', role: 'the moto-helmet avatar', icon: 'avatar', color: '#e8452c', accent: '#c9a464' },
    detail: {
      name: 'gold bell on red ribbon',
      payoff: 'The gold bell on the red ribbon rang under my hand.',
      icon: 'bell', color: '#ffd23f', accent: '#e8452c',
    },
    outro: 'IT MUST BE THE WIND',
    endQuestion: 'Was it really the wind, or did something ring it too?',
    script: `Fear is the quiet player that follows me through every server, and today it brought a gold bell on a red ribbon. The town looked calm, so I walked slowly down the main road for the cinematic shot. Then the sky screamed SKIBIDI, the houses started spinning, and my car rolled backward through a fence. Chaos. I jumped out and ran past the welcome sign, which now said WELCOME TO OHIO twice. A giant walking toilet cashier flew past me on a scooter. I grabbed the town gate and climbed. The mayor was already standing on top. He held up a gold bell tied with a red ribbon. The back seat of my car was full of my neighbors. One of them kept ringing a small bell. The mayor said the bell was the only sound in this world that does not belong to Brainrot Town. The gate slammed shut behind me. I hid in a dumpster and held my breath. The gold bell rang once under my hand. I looked behind me. There was nobody there. It must be the wind. IT MUST BE THE WIND. So tell me, was it really the wind, or do you think something rang it too?`,
  },
};

export function kitFor(channelId) {
  return CHANNEL_KIT[channelId] || null;
}

export const KIT_ORDER = ['sticklabs', 'bloxtales', 'blitz', 'blitzlabs', 'historycaps', 'ahapop', 'weretheywrong'];
