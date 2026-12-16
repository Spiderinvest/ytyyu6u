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
    title: 'Raw Test 7% vs Result 40%: 300 Throws',
    test: { label: '300 THROWS · 12 CUPS', raw: '7%', result: '40%' },
    narrator: 'Bolt here. One puzzle, one real number.',
    signature: { label: 'TEST GRID', shape: 'grid', color: '#b7ff3a', accent: '#1d3a2b' },
    mascot: { name: 'Bolt', role: 'the lab bot', icon: 'bolt', color: '#b7ff3a', accent: '#1d3a2b' },
    detail: {
      name: 'bent red paperclip',
      payoff: 'The bent red paperclip is still in my pocket.',
      icon: 'clip', color: '#ff5a4a', accent: '#1d3a2b',
    },
    endQuestion: 'Is this a religious pattern or just a coincidence?',
    reveal: {
      story: 'A Number Pattern in the Bible',
      verse: '40 days · Genesis 7:12    7 pairs · Genesis 7:2',
      verse2: '12 tribes · Genesis 49:28    300 men · Judges 7:6',
      question: 'Is this a religious pattern or just a coincidence?',
    },
    script: `Fear made my hands shake, so I ran one test with 300 throws and 12 cups. Raw test: blindfolded, 7 percent hit. Result: same throw, same cups, with my feet measured, 40 percent hit. I put the bent red paperclip on the rim as my marker. The first throws bounced across the table. Then my partner filmed my feet and the number climbed. At the end the screen showed four numbers: 300 throws, 12 cups, 7 percent raw, 40 percent result. My partner went quiet. She lined the numbers up: 40, 7, 12, 300. She said they match a pattern in an old book. 40 days of rain. 7 pairs of clean animals. 12 tribes. 300 soldiers. I opened the page and read it aloud. I put the bent red paperclip in my pocket. The test was not luck. It was the angle nobody measured. Would you trust the first number, or would you test it again?`,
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
    title: 'Pop Fact 41: Why a Rainbow Is a Circle',
    endQuestion: 'Is the bow in the cloud a promise, or just weather?',
    reveal: {
      story: 'The Rainbow Covenant',
      verse: 'Genesis 9:13',
      question: 'Is the bow in the cloud a promise, or just weather?',
    },
    script: `Embarrassment has a sound: the tiny blue star sticker on my lunch box. I called a rainbow a flat arch. It is a full circle. Sunlight bends in each drop and leaves at 42 degrees. The ground hides the rest. An old line calls it a bow in the cloud. Would you admit the guess, or change the subject?`,
    shortScript: `Embarrassment has a sound: the tiny blue star sticker on my lunch box. I called a rainbow a flat arch. It is a full circle. Sunlight bends in each drop and leaves at 42 degrees. The ground hides the rest. An old line calls it a bow in the cloud. Would you admit the guess, or change the subject?`,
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
    title: 'We Put Stones on the Table for Her. Then My Grandfather Stood Up',
    endQuestion: 'Was Dan right to stop the stones, or should she have answered?',
    reveal: {
      story: 'The Woman Caught in Adultery',
      verse: 'John 8:1-11',
      question: 'Was Dan right to stop the stones, or should she have answered?',
    },
    script: `Guilt sat at my family dinner like an empty chair, and it came with a gold key on a red string. My cousin Sam brought his girlfriend Mia home. Everyone knew she had lied to her last partner. Her ex walked in with a box of receipts and told the whole table to punish her. Someone put a stone beside her plate. Then another. I picked a stone from the garden and put it with mine. Mia never looked up. She held a gold key on a red string around her neck. My grandfather Dan had not spoken all night. He stood up and looked at every stone. Let the one who never lied pick up the first stone, he said. Nobody moved. I had lied to my own wife that morning. One by one, the stones went back into the garden. Mia stood alone by the door. Dan did not say she was innocent. He said none of us had the right to throw. I put my hand in my pocket. The gold key on the red string was in my pocket all along. So, were they wrong? Tell me below: was Dan right to stop the stones, or should she have answered for what she did?`,
  },
  bloxtales: {
    name: 'BloxTales',
    emotion: 'Fear',
    narrator: 'Blox here. In this world, one small thing always comes back.',
    signature: { label: 'BLOX BRICK', shape: 'brick', color: '#e8452c', accent: '#c9a464' },
    mascot: { name: 'Blox', role: 'the moto-helmet avatar', icon: 'avatar', color: '#e8452c', accent: '#c9a464' },
    detail: {
      name: 'five smooth stones in a pouch',
      payoff: 'The pouch had five stones that morning. One was gone.',
      icon: 'seal', color: '#b9c2cc', accent: '#e8452c',
    },
    title: 'I Bet My Whole Team on the Giant and Lost Everything (Roblox Story)',
    outro: 'IT MUST BE THE WIND',
    endQuestion: 'Was this just a story, or is it for you too?',
    reveal: {
      story: 'David and Goliath',
      verse: '1 Samuel 17:47',
      verseText: 'The battle is the Lord\u2019s, and he will give all of you into our hands.',
      gospel: 'We cannot win our own battle against sin. Jesus fought it for us, died on the cross and rose again, so everyone who trusts him can stand.',
      question: 'Was this just a story, or is it for you too?',
    },
    script: `Fear is the small voice that told me to hide behind the big man. The rival crew sent a champion, and our whole team hid in the tents. For forty mornings the giant stood in the valley and shouted across the river. He was twice my height, with a spear like a fence post and a shield like a door. I put my money on the giant. Then my little brother Milo walked in with bread and cheese. He heard the giant shout and asked why nobody was going out. I laughed at him. He was a kid with a sling and five smooth stones in a pouch. Milo walked down to the river and picked up five smooth stones. The giant laughed so hard his shield shook. He told Milo to come closer. Milo put one stone in his sling and ran toward the giant. The stone hit the giant in the forehead. He fell face down in the dirt. The rival crew dropped their spears and ran. I stood there with my empty purse. I had bet everything on the giant. The pouch had five stones that morning. One was gone. The wind moved the tent flap. It must be the wind. IT MUST BE THE WIND.`,
  },
};

export function kitFor(channelId) {
  return CHANNEL_KIT[channelId] || null;
}

export const KIT_ORDER = ['sticklabs', 'bloxtales', 'blitz', 'blitzlabs', 'historycaps', 'ahapop', 'weretheywrong'];
