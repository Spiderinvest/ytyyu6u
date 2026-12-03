// node build-slate.mjs            writes plan-90.json and _slate-table.md from SLATE below
// node build-slate.mjs --check    prints the slate and the rule checks, writes nothing
//
// The slate is the 90-day queue for BloxTales: one rule per day, 3 December 2026 to 2 March 2027.
// Every entry is the brief a story.json is written from; the video itself is made by queue.sh.
// Titles follow STYLE.md: two to four words and one emoji, the emoji naming the device.

import fs from 'node:fs'

const START = '2026-12-03'
const DAYS = 90

// [title, emoji, rule (the one law of the world), twist (the loophole or the cost), question]
const SLATE = [
  // week 1 - bodies
  ['Every Step 👟', 'you hear a step counted out loud for every step anyone takes'],
  ['Borrowed Face 🎭', 'you can wear any face you have seen for one hour'],
  ['Left Hand Lies 🖐️', 'your left hand always answers honestly, out loud'],
  ['Two Shadows 🌗', 'your shadow moves one second behind you'],
  ['Too Tall 📏', 'you grow a centimetre every time someone lies to you'],
  ['The Itch 🐜', 'nobody can scratch an itch until someone else says the word'],
  ['No Blinking 👁️', 'if you blink, everyone in the room sees what you were thinking'],
  // week 2 - time
  ['Free Rewind ⏪', 'you can rewind one minute, but you keep the memory of it'],
  ['One Minute Late ⏱️', 'being late makes the clock late instead of you'],
  ['Paused Crowd ⏸️', 'you stop time for everyone except one person'],
  ['Same Tuesday 🔁', 'every Tuesday repeats until you fix one thing in it'],
  ['Early Bird 🌅', 'you wake up one hour before every alarm, forever'],
  ['Slow Sunday 🐌', 'Sunday lasts twice as long for whoever is bored'],
  ['Fast Forward ⏩', 'you can skip any day, and the day still spends you'],
  // week 3 - money
  ['Free Coins 🪙', 'any coin you find on the floor is yours and worth exactly what you need'],
  ['Price Tag Eyes 🏷️', 'you see the price of everything above people\'s heads'],
  ['Loud Wallet 🔊', 'your money makes a sound only thieves can hear'],
  ['The Receipt 🧾', 'every favour you do prints a receipt the other person can read'],
  ['Sold Out 🚫', 'anything you say you want becomes unavailable to you'],
  ['Tip Jar 🫙', 'being kind pays out in coins, and the coins expire at midnight'],
  ['Change Counter 🧮', 'you can hear how much change anyone is carrying'],
  // week 4 - school
  ['Homework Eats 🍽️', 'homework has to be fed, and it eats memories'],
  ['Wrong Answer Bell 🔔', 'a bell rings in your head before you say something wrong'],
  ['The Back Row 🪑', 'the back row of any room is a different place with different rules'],
  ['Late Pass 🎫', 'a late pass lets you be late, but it takes the time from somewhere'],
  ['Copy Eyes 👀', 'you can copy any skill by watching it for ten seconds'],
  ['Exam Whistle 📣', 'everyone can hear your heartbeat during a test'],
  ['Empty Desk 🗄️', 'the empty desk in every classroom belongs to someone nobody remembers'],
  // week 5 - friends
  ['High Five 🤝', 'a high five swaps one thing between the two of you'],
  ['One Lie A Day 🤥', 'you get one lie a day and everyone believes it'],
  ['Loud Thoughts 💭', 'your thoughts play out loud, three seconds delayed'],
  ['The Group Chat 📱', 'every group chat you are in can see your room'],
  ['Best Friend Timer ⏳', 'a countdown shows how long each friendship will last'],
  ['Goodbye Handshake 👋', 'a handshake decides who forgets who'],
  ['Third Wheel 🛞', 'two people standing together become invisible to a third'],
  // week 6 - screens
  ['Lag Real Life 🐢', 'your body lags one second behind your brain'],
  ['Respawn Point 💀', 'you come back at the last place you felt safe'],
  ['Health Bar ❤️', 'everyone can see your health bar, and it drops when you are embarrassed'],
  ['Muted Voice 🔇', 'you can mute one person in real life, and no one notices'],
  ['Save Point 💾', 'you can save one moment and reload it once'],
  ['Skin Shop 🧢', 'outfits you buy change what people believe about you'],
  ['Boss Music 🎵', 'music plays when a fight starts, and everyone hears yours'],
  // week 7 - family
  ['Dad\'s Rules 📜', 'every house rule your parents ever said becomes law for everyone'],
  ['Borrowed Age 🎂', 'you can borrow one year from a family member'],
  ['Sibling Echo 🗣️', 'whatever your sibling says happens to you a week later'],
  ['Mom Knows 👩', 'your mother can see one true thing about you per day'],
  ['Family Photo 📸', 'photos show how everyone actually felt in that moment'],
  ['The Spare Key 🔑', 'a spare key opens the last place you were happy'],
  ['Dinner Table Law 🍲', 'nobody can leave the table until every secret is said'],
  // week 8 - weather and the world
  ['Rain Follows 🧍', 'the rain follows whoever is saddest'],
  ['No Shadows ☀️', 'the sun only shines where someone is being honest'],
  ['Gravity Off 🎈', 'you can turn gravity off for one object at a time'],
  ['Sky Floor ⛅', 'the sky is a floor you can walk on if you stop being afraid'],
  ['Cold Hands ❄️', 'your hands get colder the longer you hold something back'],
  ['Wednesday Wind 🌬️', 'a wind every Wednesday takes one thing off everyone'],
  ['The Sun\'s Shift 🌞', 'the sun only works eight hours, and it takes a day off'],
  // week 9 - sleep
  ['Dream Replay 💤', 'you can watch last night\'s dream again, but so can everyone else'],
  ['Sleep Debt 🛏️', 'every hour you miss is owed to someone else'],
  ['Alarm Truth ⏰', 'your alarm tells the room why you set it'],
  ['Nap Shop 😴', 'sleep can be bought, and sold, and stolen'],
  ['Night Shift 🌙', 'between 2 and 3 AM a second town runs beside this one'],
  ['Snore Meter 📢', 'your snoring is broadcast to everyone who knows you'],
  ['Bed Gravity 🛌', 'beds are harder to leave the more you need to leave them'],
  // week 10 - words
  ['Name Tags 🪪', 'everyone sees your worst nickname floating above your head'],
  ['Whisper Louder 🤫', 'whispering is the only way to be heard'],
  ['Last Word 🗨️', 'whoever speaks last controls what happened'],
  ['Compliment Tax 🎀', 'every compliment you give costs you something real'],
  ['Swear Jar 🪣', 'swearing puts coins in a jar that judges you'],
  ['Promise Glue 🧴', 'a promise physically sticks your hand to the person'],
  ['Sorry Counter 🙇', 'everyone can see how many times you have said sorry'],
  // week 11 - objects
  ['The Loyal Chair 🛋️', 'furniture remembers who sat on it and follows them home'],
  ['Lost Sock Kingdom 🧦', 'the missing socks built a town and they want you back'],
  ['Umbrella Tax ☂️', 'shelter costs one memory per minute'],
  ['Charger Thief 🔌', 'chargers move to whoever needs them most'],
  ['The Pen Knows ✏️', 'whatever you write with a borrowed pen becomes true for the owner'],
  ['Broken Mirror 🪞', 'a broken mirror shows the room seven years from now'],
  ['Backpack Portal 🎒', 'your bag holds exactly one door to somewhere you have been'],
  // week 12 - the town
  ['Street Signs 🪧', 'street signs say what really happened there'],
  ['The Shortcut 🛣️', 'a shortcut appears when you are late, and it takes something'],
  ['Bus 404 🚌', 'a bus arrives only for people who have nowhere to be'],
  ['Corner Shop 🏪', 'the corner shop sells anything you have lost, at cost'],
  ['Puddle World 💧', 'every puddle is a door to the same street, one hour earlier'],
  ['The Bench 🌳', 'anyone who sits on the bench tells the truth for an hour'],
  ['Lamp Post Curfew 🔦', 'the streetlights go out one by one behind you'],
  // week 13 - the last six
  ['The Loophole 🕳️', 'every rule has one hole and the town keeps it locked'],
  ['Everyone Knows 🤐', 'everyone already knows the thing you are about to say'],
  ['Your Own Rule 📖', 'you can write one rule, and it applies to you first'],
  ['The Last Person 👤', 'the last person awake becomes the town\'s memory'],
  ['World Reset 🔄', 'the town restarts at midnight, and one person keeps the day'],
  ['Part Two 🎬', 'the world ends on a Tuesday, and someone has already seen it'],
]

// The loophole or the cost, one line per day, in the same order as SLATE.
const TWISTS = [
  'the count only stops when the room is silent, so everyone freezes at once',
  'the face you wear keeps the memory of the last person who made it',
  'you can tape your left hand shut, and then the other hand starts lying',
  'whoever your shadow is following gets the credit for everything you do',
  'the only thing that shrinks you is someone telling you the truth',
  'one scratch at a time passes between people, so the whole town owes each other a scratch',
  'you can think in pictures, and a picture of a rainbow takes a whole minute',
  'the second minute is theirs, and they spend it telling everyone what you did',
  'the clock blames the street, and the street blames you back',
  'the one person still moving can change anything, but nobody remembers it after',
  'you fix the small thing every time and the big thing never gets a Tuesday',
  'the hour is not yours: you have to spend it on something, and the town is watching',
  'the bored person is the only one who can end it, and they are stuck in a queue',
  'the day still happens to you, and it happens to someone else too',
  'the coin is worth what you need, so everyone finds out what you need',
  'you see what people will pay, not what they are worth, and you start charging friends',
  'thieves can hear it, and so can everyone you owe',
  'the receipt lists what you wanted back, in front of the person who owes it',
  'you get it back by telling everyone you never wanted it',
  'the coins expire, so the kindness has to happen right before midnight',
  'you can hear a purse from a street away, and so can a bad friend',
  'you feed it with the memory of the test instead, and the test comes back',
  'you can say the wrong thing on purpose and the bell only rings after',
  'the back row keeps its own time, and the teacher cannot see it',
  'you take the time from the lesson, so the class ends early and nobody knows the answer',
  'you can only copy what the person does badly, and that is what you learn',
  'you can hear everyone else\'s too, and one of them is terrified',
  'you can sit in it, and the classroom forgets you were ever there',
  'you can swap a bad grade for a bad haircut and no one can tell which',
  'everyone believes it, so you can only lie about something boring',
  'you learn to think in silence and the delay gets shorter',
  'you have to redecorate the room, and the chat votes',
  'you end it early, and the friendship ends the way you ended it',
  'you can shake and pretend, and the forgetting goes both ways',
  'the invisible third person can take something and nobody sees who',
  'you learn to move first and the lag becomes a plan',
  'someone moves your safe place and you come back to the wrong house',
  'you can wear a jacket that covers it, and the bar drops anyway',
  'the muted person can still write, and they write to everyone',
  'you reload and lose the thing you saved it for',
  'the cheapest outfit makes people agree with you, and they agree about everything',
  'you can turn yours off, and then everyone hears the town\'s',
  'the parent deletes a rule and the house changes shape',
  'you have to give the year back before anything good happens in it',
  'you can say the opposite for a week and it arrives as the truth',
  'she sees the one thing you were hiding, and she was the one you hid it from',
  'the photo shows the person holding the camera, and nobody will admit who it was',
  'you can move the happy place and carry the key everywhere',
  'one person tells a secret and the doors lock again; the meal can outlast the family',
  'you can stand where it is not raining and it follows you, like a pet',
  'you can be honest for an afternoon and the whole town gets a tan',
  'you turn it off under something heavy and it comes back twice as strong',
  'you walk up there once, and everything you left below gets heavier',
  'you hold something big enough to warm them, and it is never the right thing',
  'you can tie one thing down, and the wind takes the rope',
  'it takes a day off and the town pays for the light it missed',
  'you can sell the replay to the person who was in it',
  'you sleep and someone wakes up tired in your place',
  'you can set it for someone else\'s reason and it is worse',
  'you buy a night from someone who needs it more, and you both dream it',
  'you can get there, and the second town is the one where nobody missed you',
  'you can sleep somewhere nobody knows you and the broadcast goes quiet',
  'you make it harder for yourself and the bed wins',
  'you change it and people see the name you gave yourself, and they laugh',
  'you can shout, and the whisperers hear it as a whisper anyway',
  'you let someone else speak last and they take the day from you',
  'you compliment a stranger and pay with your voice for a day',
  'the jar is the only thing that will tell you who you are',
  'you keep every promise and end up tied to a fence',
  'you stop saying it and the counter freezes high, and everyone can see it',
  'you sit somewhere else and the chair brings the old place to you',
  'you go back for one sock and the town makes you its king',
  'you share it and the memory is split in half between you',
  'you unplug everything and the charger takes the power from the street',
  'you write something kind and it happens to the person who lent it, in your hand',
  'you cover the mirror and the room still changes',
  'you step through and the door stays where you left it, open',
  'you paint one over and the town argues about what happened',
  'you take the shortcut and arrive with less than you left with',
  'you get on and it takes you where you were needed, not where you asked',
  'you buy back a lost thing and the shop keeps the reason you lost it',
  'you go through one and meet yourself, and one of you has to leave',
  'you sit on it to hide and the truth comes out sideways',
  'you walk faster than the dark and the last lamp stays on for you',
  'the hole is only big enough for the rule you hate most',
  'you say it first and everyone finds out you knew',
  'the rule applies to you first, so you write it for someone else and it still hits you',
  'you have to give the day to someone, and you pick the person who hates you',
  'you are the one who keeps the day, and it is the worst day in the town',
  'you can watch the ending and the town knows you did',
]

if (SLATE.length !== DAYS) { console.error(`SLATE has ${SLATE.length} entries, expected ${DAYS}`); process.exit(1) }
if (TWISTS.length !== DAYS) { console.error(`TWISTS has ${TWISTS.length} entries, expected ${DAYS}`); process.exit(1) }

const emoji = /(\p{Extended_Pictographic})/u
const titleOf = (t) => t.replace(/\s*[\p{Extended_Pictographic}].*$/u, '').trim()
const emojiOf = (t) => (t.match(/\p{Extended_Pictographic}/u) ?? [''])[0]
const days = []
const problems = []
for (let i = 0; i < SLATE.length; i++) {
  const [raw, rule] = SLATE[i]
  const twist = TWISTS[i]
  const question = 'What rule should this world have next?'
  const title = titleOf(raw), em = emojiOf(raw)
  const date = new Date(Date.UTC(2026, 11, 3 + i)).toISOString().slice(0, 10)
  const words = title.split(/\s+/).filter(Boolean).length
  if (words < 2 || words > 4) problems.push(`day ${i + 1} "${title}" has ${words} words`)
  if (!em) problems.push(`day ${i + 1} "${title}" has no emoji`)
  days.push({ day: i + 1, date, title, emoji: em, rule, twist, question: question ?? 'What rule should this world have next?', status: 'planned' })
}

const seen = new Set()
for (const d of days) { if (seen.has(d.title)) problems.push(`duplicate title "${d.title}"`); seen.add(d.title) }

if (process.argv.includes('--check') || problems.length) {
  for (const d of days) console.log(`${String(d.day).padStart(2)} ${d.date} ${d.title} ${d.emoji}  - ${d.rule}`)
  if (problems.length) { console.error('\n' + problems.join('\n')); process.exit(1) }
  console.log(`\n${days.length} days, ${new Set(days.map((d) => d.title)).size} distinct titles, no title over four words.`)
  process.exit(0)
}

fs.writeFileSync(new URL('./plan-90.json', import.meta.url), JSON.stringify({ channel: 'BloxTales', start: START, days }, null, 2) + '\n')
const table = ['| day | date | title | the rule | the loophole or the cost |', '|---|---|---|---|---|']
  .concat(days.map((d) => `| ${d.day} | ${d.date.slice(5)} | **${d.title}** ${d.emoji} | in this world, ${d.rule} | ${d.twist} |`))
  .join('\n') + '\n'
fs.writeFileSync(new URL('./_slate-table.md', import.meta.url), table)
console.log(`wrote plan-90.json and _slate-table.md (${days.length} days)`)
