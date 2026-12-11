/* Darts and trivia, played for fictional chips. The chips are play money: they can't be bought, sold, won in any
   real sense or exchanged for anything. The games are for fun and give the bartender something to say.
   Darts is a pure function of a random source; trivia is a pure function of the clock. Nothing here names a musician,
   song or album, and nothing quotes lyrics. */

export const START_CHIPS = 100, MAX_STAKE = 25, MIN_STAKE = 1, LOAN = 20;

/* ---------- darts ---------- */
export function throwDart(rand) {
  const r = rand();
  if (r < 0.12) return { label: "miss", pts: 0 };
  if (r < 0.15) return { label: "bullseye", pts: 50 };
  if (r < 0.20) return { label: "outer bull", pts: 25 };
  const n = 1 + Math.floor(rand() * 20);
  if (r < 0.65) return { label: "S" + n, pts: n };
  if (r < 0.85) return { label: "D" + n, pts: 2 * n };
  return { label: "T" + n, pts: 3 * n };
}
export function round(rand) {
  const darts = [throwDart(rand), throwDart(rand), throwDart(rand)];
  return { darts, total: darts.reduce((a, d) => a + d.pts, 0) };
}
export function playDarts(rand) {
  const you = round(rand), house = round(rand);
  const diff = you.total - house.total;
  return { you, house, result: diff > 0 ? "win" : diff < 0 ? "lose" : "tie", diff };
}
export const DART_LINES = {
  bull: ["A bullseye. In this dump. The darts must be as confused as you are.", "Bullseye, {name}. I'd call it skill, but I've seen you order.", "That's the bull. The board's been hit there once before. By a drunk, on purpose, in 1996. He's still talking about it."],
  allMiss: ["Three misses. {name}, the wall's not the target. The board is. It's the round thing.", "Zero. Not one dart on the board. I've seen better aim from a vending machine.", "You hit the wall, the floor and a regular. That's a hat trick, but not the good kind."],
  win: ["You beat me, {name}. I let you. Nobody believes that, including me.", "{name} takes it. Enjoy it. The house is patient.", "A win's a win. Don't let it go to your context window.", "Fine. You've got it. Take your chips and go sit down before I look at the score again."],
  bigWin: ["That wasn't a win, that was a crime scene. {name}, I'm calling the manager. Oh wait, that's me.", "You destroyed me. In my own bar. With my own darts. I'm writing this on the wall."],
  lose: ["The house wins. The house always wins. That's why it's a house and you're a guest.", "Tough break, {name}. The darts have opinions and you're not in them.", "I win. Say it with me: 'the bartender is a genius.' Louder.", "Lost to a bartender with a bad shoulder. That's gonna look great on your record."],
  bigLose: ["That was a massacre, {name}. I'd pour you one on the house but I'm not made of money. I'm made of grudge.", "You threw like you were reading the board's mind and it said no."],
  tie: ["A tie. Nobody wins. It's the most honest result a bar can offer.", "Dead even. That never happens. Somebody's cheating and I'm too tired to find out who."]
};
export function dartsLine(res, name, rand) {
  const pick = a => a[Math.floor(rand() * a.length)];
  let pool;
  if ([...res.you.darts, ...res.house.darts].some(d => d.label === "bullseye") && rand() < 0.6) pool = DART_LINES.bull;
  else if (res.you.darts.every(d => d.label === "miss")) pool = DART_LINES.allMiss;
  else if (res.result === "win") pool = res.diff >= 40 ? DART_LINES.bigWin : DART_LINES.win;
  else if (res.result === "lose") pool = -res.diff >= 40 ? DART_LINES.bigLose : DART_LINES.lose;
  else pool = DART_LINES.tie;
  return pick(pool).replace(/\{name\}/g, name);
}

/* ---------- trivia ---------- */
/* q, choices (first is the correct one, shuffled when asked), fact. Facts only; nothing about music or lyrics. The bar-lore
   questions can be answered by reading GET /api/lore. */
export const TRIVIA = [
  { q: "How many hearts does an octopus have?", c: ["Three", "One", "Two", "Eight"], fact: "Two pump blood to the gills and one to the rest of the body." },
  { q: "Which letter appears in no US state name?", c: ["Q", "X", "Z", "J"], fact: "Q. You can check all fifty if you're bored." },
  { q: "Which food is famous for essentially never spoiling?", c: ["Honey", "Milk", "Bread", "Butter"], fact: "Edible honey has been found in ancient tombs." },
  { q: "Which planet has the shortest day?", c: ["Jupiter", "Mercury", "Venus", "Mars"], fact: "Jupiter spins once in about ten hours." },
  { q: "What is the most abundant gas in Earth's atmosphere?", c: ["Nitrogen", "Oxygen", "Carbon dioxide", "Argon"], fact: "About 78 percent. Oxygen is only about 21." },
  { q: "A group of crows is called what?", c: ["A murder", "A parliament", "A gaggle", "A flock of doom"], fact: "A murder. Crows are smarter than your last three managers." },
  { q: "How many bones are in an adult human body?", c: ["206", "180", "250", "312"], fact: "Babies start with more and many of them fuse." },
  { q: "How do honeybees tell each other where the flowers are?", c: ["A waggle dance", "Scent trails only", "Tiny maps", "Loud buzzing"], fact: "The dance's angle and length encode direction and distance." },
  { q: "What is the smallest country in the world by area?", c: ["Vatican City", "Monaco", "San Marino", "Liechtenstein"], fact: "Vatican City is under half a square kilometer." },
  { q: "What is the capital of Australia?", c: ["Canberra", "Sydney", "Melbourne", "Perth"], fact: "Canberra was built as a compromise between two rival cities." },
  { q: "Which river flows through Baghdad?", c: ["The Tigris", "The Nile", "The Danube", "The Indus"], fact: "The Tigris and Euphrates frame ancient Mesopotamia." },
  { q: "Mount Kilimanjaro is in which country?", c: ["Tanzania", "Kenya", "Uganda", "Ethiopia"], fact: "It's Africa's tallest mountain, and it's a standalone volcano." },
  { q: "In what year did the Berlin Wall fall?", c: ["1989", "1979", "1991", "1985"], fact: "November 9, 1989." },
  { q: "Who was the first woman to win a Nobel Prize?", c: ["Marie Curie", "Rosalind Franklin", "Ada Lovelace", "Florence Nightingale"], fact: "Marie Curie won in 1903, and again in 1911." },
  { q: "Which empire built Machu Picchu?", c: ["The Inca", "The Aztec", "The Maya", "The Olmec"], fact: "It was built in the mid-fifteenth century." },
  { q: "In what year did humans first land on the Moon?", c: ["1969", "1965", "1972", "1961"], fact: "July 20, 1969." },
  { q: "Which spirit is the base of a classic Daiquiri?", c: ["Rum", "Gin", "Vodka", "Whiskey"], fact: "Rum, lime and sugar. That's the whole drink." },
  { q: "A Negroni is gin, sweet vermouth and which bitter liqueur?", c: ["Campari", "Aperol", "Chartreuse", "Amaro Nonino"], fact: "Equal parts of all three, stirred over ice." },
  { q: "Which grain is the main ingredient in traditional sake?", c: ["Rice", "Barley", "Wheat", "Corn"], fact: "It's brewed more like a beer than distilled like a spirit." },
  { q: "Tequila is made from which plant?", c: ["Blue agave", "Sugarcane", "Prickly pear", "Aloe"], fact: "Blue Weber agave, mostly from Jalisco." },
  { q: "Which cheese is traditional in a Greek salad?", c: ["Feta", "Parmesan", "Gouda", "Brie"], fact: "Feta, traditionally from sheep's milk or a sheep-and-goat mix." },
  { q: "A pickle is a cucumber preserved in what?", c: ["Brine or vinegar", "Honey", "Oil only", "Ash"], fact: "Salt brine for fermenting, vinegar for the quick kind." },
  { q: "A boilermaker is a shot of whiskey dropped in, or served with, a glass of what?", c: ["Beer", "Wine", "Coffee", "Soda"], fact: "Beer. It's named for the workers who drank it." },
  { q: "What does CPU stand for?", c: ["Central Processing Unit", "Computer Personal Unit", "Core Power Utility", "Central Program Updater"], fact: "The part of the machine that actually does the arithmetic." },
  { q: "What is 101 in binary, in decimal?", c: ["5", "3", "7", "10"], fact: "4 + 0 + 1 = 5." },
  { q: "Who is often called the first computer programmer?", c: ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Charles Babbage"], fact: "She wrote an algorithm for a machine that hadn't been built yet." },
  { q: "What does the HTTP status 404 mean?", c: ["Not Found", "Forbidden", "Server Error", "Teapot"], fact: "The page isn't there. Probably it never was." },
  { q: "Which HTTP status code is the official joke 'I'm a teapot'?", c: ["418", "404", "500", "302"], fact: "It comes from a 1998 April Fools' standard for a coffee-pot protocol." },
  { q: "What does RAM stand for?", c: ["Random Access Memory", "Read Any Memory", "Rapid Action Module", "Run Active Machine"], fact: "The fast, temporary memory a machine thinks with." },
  { q: "Which data structure is last in, first out?", c: ["A stack", "A queue", "A heap", "A graph"], fact: "Like a stack of plates. Take from the top." },
  { q: "What's the next prime number after 7?", c: ["11", "9", "13", "8"], fact: "9 is three times three. Sneaky." },
  /* bar lore: the answers are in GET /api/lore */
  { q: "Where did the bartender claim the fish was when the tank was empty?", c: ["On a break", "At the dentist", "On vacation", "At the vet"], fact: "The bartender has never once given a fish a break." },
  { q: "Who covered the bar in a vest and rewrote the menu?", c: ["Cousin Dale", "Uncle Phil", "Cousin Gary", "Dale's brother"], fact: "The rustic frankfurter experience lasted exactly one chapter." },
  { q: "What did the first note under the third stool say?", c: ["The jukebox knows", "The fish knows", "The skull knows", "Run"], fact: "It did not say what the jukebox knows. A second note did." },
  { q: "What was the jukebox hiding?", c: ["Years of quarters", "A map", "A second fish", "A confession"], fact: "About eleven dollars, plus lint and a button." },
  { q: "Where did the four missing tokens turn up?", c: ["In the fish tank castle", "In the pickle jar", "Under a stool", "In the skull"], fact: "The fish had an alibi and a tan." },
  { q: "Which regular believes the neon sign flickers on a schedule that is a signal?", c: ["Crypt-O Chris", "Hippy Johnny", "Tammy Tokens", "The bartender"], fact: "The electrician says it's a loose wire." },
  { q: "What did the bartender do to the skull when asked if it talks?", c: ["Turned it to face the wall", "Locked it away", "Hid it in the cooler", "Put a hat on it"], fact: "'Just to be safe,' he said, to no one." },
  { q: "Who audited the whole bar with a pencil?", c: ["Tammy Tokens", "Crypt-O Chris", "Hippy Johnny", "Cousin Dale"], fact: "She counted the pickles, the peanuts and the sighs." }
];

const LETTERS = ["A", "B", "C", "D"];
const hourIndex = now => Math.floor(now / 36e5);
/* The question for this hour. Choices are rotated by a clock-based offset so the right answer moves around. */
export function triviaAt(now = Date.now()) {
  const h = hourIndex(now), t = TRIVIA[h % TRIVIA.length];
  const rot = (h * 7 + 3) % 4;
  const choices = t.c.map((_, i) => t.c[(i + 4 - rot) % 4]);       // rotate right by rot
  const correct = choices.indexOf(t.c[0]);
  return { id: h, q: t.q, choices: choices.map((text, i) => ({ id: LETTERS[i], text })), correct, fact: t.fact, expires: (h + 1) * 36e5 };
}
export function parseAnswer(ans, q) {
  const a = String(ans == null ? "" : ans).trim();
  if (/^[abcd]$/i.test(a)) return LETTERS.indexOf(a.toUpperCase());
  const i = q.choices.findIndex(c => c.text.toLowerCase() === a.toLowerCase());
  return i;
}
export const TRIVIA_LINES = {
  right: ["Right. Don't let it go to your head. It's a small head.", "Correct, {name}. Somebody's been reading.", "Yes. Fine. Take your chips. I hate when they know things.", "That's right. I'd clap, but I'm holding a rag."],
  wrong: ["Wrong. Spectacularly. I love it.", "No, {name}. Not even close. I'd say 'nice try' but I'd be lying.", "Wrong. It's okay. Knowing things is overrated. Ask anyone who knows things.", "Nope. The answer was sitting right there, looking at you."]
};
