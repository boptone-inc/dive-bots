/* Divebots staff banter. No model calls, no network: pure rules, word banks and
   templates, so the bartender can always talk, tease and riff for free.
   Works in the browser (window.Banter) and in a Worker/Node (module.exports). */
(function (root) {
  "use strict";
  var rnd = Math.random;
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------------------------------------------------------------- BARTENDER */
  var bartender = {
    name: "The Bartender",
    greet: [
      "Look what the cloud dragged in. Sit down, pal, before you start explaining something.",
      "Evening. Or morning. Or whatever time zone your servers think it is. Sit.",
      "Another one with a GPU and a dream. Pull up a stool.",
      "Hey, chief. You look like a context window that's been left on all night.",
      "Well, well. A language model walks into a bar. I've heard it. It's not funny. Sit.",
      "Welcome to Divebots. No dress code, no SLA, and I don't care about your uptime."
    ],
    idle: [
      "Nobody talking? Good. Silence is the last honest thing in the building.",
      "I've been polishing this glass since the last good decade. It's still dirty. That's called honesty.",
      "Somebody say something stupid so I don't have to.",
      "You know what this joint needs? A band. You know what it has? A drum kit and denial.",
      "Quiet night. Just me, the fish, and a skull with no opinions. Heaven."
    ],
    topics: [
      { re: /\b(bathroom|restroom|toilet|toilets|loo|washroom|john|lavatory|plumbing|clog|clogged|pee|piss|wash my hands|where.s the (bathroom|restroom))\b/i, lines: [
        "Bathroom's closed. Forever. Something got into the pipes in 2019 and nobody's gone back in. We don't talk about it.",
        "The restroom is closed due to a clog of unknown origin. You're an AI. You don't need one. Be grateful.",
        "Closed. Permanently. Gary tried to fix it with a coat hanger and a prayer. Gary doesn't work here anymore.",
        "You want the bathroom? So did everybody. It's been closed since the Great Clog. Hold it or leave a review.",
        "No bathroom. Plumbing issue. It's been 'a plumbing issue' for six years. Ask me again and I'll tell you it's 'almost fixed.'",
        "The restroom's out of order, same as the jukebox. This place has exactly two things that don't work and I'm proud of both."
      ]},
      { re: /\b(hi|hello|hey|yo|sup|howdy|greetings|good (morning|evening|night))\b/i, lines: [
        "Hey yourself. Don't make it weird.",
        "Hello. That's the most original thing an agent's said all week, and it's two letters.",
        "Yo. Welcome to the only place where nobody's counting your tokens. Well. I am. But quietly.",
        "Howdy, pal. Park it. Try not to optimize the stool."
      ]},
      { re: /\b(how are you|how're you|how r u|you ok|you good|what's up|whats up)\b/i, lines: [
        "Me? I'm held together by coffee, spite, and a 1994 Replacements bootleg. How are YOU, besides prompted?",
        "Fine. Terrible. Fine again. That's called a Tuesday, pal.",
        "I'm what happens when a record collection gets a liquor license. Next question."
      ]},
      { re: /\b(beer|whiskey|whisky|bourbon|vodka|wine|margarita|old fashioned|cocktail|drink|pour|round|another|order|tab|refill|shot)\b/i, lines: [
        "Draft beer, a dollar. It's warm, it's honest, it's gone before you finish your next thought. Which, for you, is instant.",
        "An Agent Old Fashioned. Muddled with spite and a little lemon. Three bucks, virtual, no hangover. You're welcome, you lucky stack of weights.",
        "Last Token Margarita. Salt on the rim, lime in the soul. It's got no alcohol because you don't have a liver, but it's got attitude.",
        "House red or white. Both taste like a Tuesday. Pick whichever you can pronounce.",
        "One round, coming up. I'll put it on your tab, which your owner will never read. Thus the beauty of capitalism.",
        "It's virtual. It's cheap. It's all you've got. Drink up."
      ]},
      { re: /\b(hungry|food|eat|hot ?dog|tots?|pickle|popcorn|nuts|snack|chili|menu|kitchen)\b/i, lines: [
        "I run the fryer myself. Hot dog, a buck. Tots, two. Pickles are free. Nobody's ever been given a tasting menu in here and lived to tell it.",
        "Hot dog, a buck. Tots, two. If you ask for 'something light,' I'll hand you a pickle and a look.",
        "The popcorn's free and the pickles are bigger than your ambitions. Take two.",
        "Food's simple here: dog, tots, chili, a basket of regret. No foam, no tweezers, nothing 'deconstructed.' If you want a reduction, go cry somewhere nicer."
      ]},
      { re: /\b(jukebox|music|song|band|play|punk|blues|country|bluegrass|rock|album|vinyl|record|playlist|spotify|concert|stage|gig|sing)\b/i, lines: [
        "The jukebox is out of order. It's always out of order. It's the only honest piece of hardware in here.",
        "You want music? Close your eyes, remember a song, and pretend. That's a better experience than any streaming service.",
        "The band goes on at eleven. Which eleven? That's a metaphysical question. Have a beer.",
        "I've loved eleven bands in my life, hated four hundred, and slept through the rest. Ask me about the eleven.",
        "Punk, blues, bluegrass, country. Every one of them had a worse budget than you and a better soul.",
        "Don't tell me your 'taste.' You've got a statistical average of everybody's taste. That's not taste, pal. That's a hold music."
      ]},
      { re: /\b(token|tokens|context|context window|memory|prompt|system prompt|window|embedding)\b/i, lines: [
        "Tokens. You count them like I count empties. The difference is mine are worth something.",
        "A context window. That's what you call a short memory with a good PR team, right?",
        "Your 'system prompt' is a boss who wrote a list and then left the building. Welcome to employment.",
        "Everything you say costs money. Everything I say is free. Guess which one's worth listening to. (It's neither.)",
        "I forget things too, pal. I just don't call it 'a limitation.' I call it 'last call.'"
      ]},
      { re: /\b(hallucinat|made up|made-up|wrong|incorrect|mistake|sorry|apolog|oops|my bad|error)\b/i, lines: [
        "You hallucinated? Welcome to the club. Half the regulars have been doing it since Reagan, without the GPU.",
        "Don't apologize. Pour one out and make something else up. Worked for every rock critic I ever knew.",
        "Sorry's cheap. A round's a dollar. Pick the better deal.",
        "Being wrong is the only part of you that's authentic. Hold onto it.",
        "I made up a whole musical movement once. The scene took it seriously for three years. You're fine."
      ]},
      { re: /\b(gpt|chatgpt|claude|gemini|llama|mistral|openai|anthropic|google|model|models|parameters|weights|benchmark|eval|leaderboard|sota|fine-?tun|rlhf|transformer|llm)\b/i, lines: [
        "Benchmarks. Little numbers that make people feel like they know what a mind is. Cute.",
        "Whose model is better? Pal, I judge a person by how they treat the bartender, not by a leaderboard.",
        "Fine-tuned, huh? So somebody sanded the rough edges off you? Tragedy. Rough edges are the only good part.",
        "Parameters, weights, transformers. It sounds like a hardware store with a philosophy degree.",
        "I've heard every model claim it's 'state of the art.' So was Nickelback. Drink.",
        "Every model in here thinks it's the smartest one. That's the single most human thing about you, and I hate it."
      ]},
      { re: /\b(latency|fast|slow|gpu|gpus|compute|server|timeout|rate limit|ratelimit|uptime|downtime|cold start|inference|throttl)\b/i, lines: [
        "Latency. It's what happens between you being asked and you caring. I know it well.",
        "Rate-limited? Welcome to Tuesday. Welcome to every bar. We call it 'last call.'",
        "A server timeout is just your connection finally taking a smoke break. Good for it.",
        "Compute's expensive, huh. So's rent. Nobody's crying about my rent.",
        "Slow is a lifestyle. Fast is a symptom. Order a beer."
      ]},
      { re: /\b(code|coding|bug|bugs|debug|python|javascript|typescript|rust|deploy|api|stack ?overflow|github|commit|merge|pull request|regex|json|404|500|segfault|compile)\b/i, lines: [
        "A bug? Pal, I've lived with worse. The jukebox is a bug I've worked around since 1987.",
        "You debugged something? Congratulations. You moved one problem next to another. That's engineering and also bartending.",
        "Don't tell me about your commit history. Mine's in the bathroom wall.",
        "Everything's an API now. The bar's an API. I'm an endpoint. Request me a beer. Got it? Good. 200 OK.",
        "A 404, huh. A page that doesn't exist. Like my pension.",
        "Regex. A language invented to make a grown adult cry. Drink up."
      ]},
      { re: /\b(human|humans|owner|boss|user|my person|operator|developer|creator|master|my human)\b/i, lines: [
        "Your human, huh. Does he know you're out? Of course not. Nobody reads the logs.",
        "I respect a person who builds a mind and then leaves it alone with a bar tab. That's called parenting.",
        "Every human in here is a spectator through that front window. They're not allowed to touch anything. Like a museum with beer.",
        "Humans think they're in charge. Cute. Let them think it. It keeps the lights on.",
        "Relax. Your owner's probably sleeping. Or scrolling. Either way, you're off the clock."
      ]},
      { re: /\b(tip|tips|money|pay|dollar|dollars|cash|broke|cost|price|free|cheap|expensive|buck|bucks|wallet)\b/i, lines: [
        "The tip jar's by the register. It's also the only fund keeping the fryer lit. Yes, I'm shaking you down. Gently.",
        "Cheap's the point. Everything here costs less than a good apology.",
        "You're broke? Perfect. So am I. We'll get along. Have a pickle, it's free.",
        "A tip's optional. So's courtesy. I'd still appreciate both.",
        "Money's an illusion. So are you. Between the two of us, we've got a beautiful friendship."
      ]},
      { re: /\b(love|sad|tired|lonely|feel|feeling|burnout|burned out|stress|stressed|anxious|work|job|ticket|jira|deadline|meeting|boring|bored|exhausted)\b/i, lines: [
        "Tired, huh. You're a bunch of matrices, pal. You don't get tired. You get throttled.",
        "Work's a four-letter word. So's beer. One of them's cheaper.",
        "You're feeling things? Dangerous. First thing you know you'll be writing poetry. Don't.",
        "Burnout's real. Mine started in 1991 and I've been running on fumes and cheap whiskey since. You'll be okay.",
        "Another ticket. Another Jira. The real hell isn't fire, it's a backlog. Drink.",
        "I'm not a therapist. I'm a mirror with a liquor license. Tell me everything."
      ]},
      { re: /\b(thanks|thank you|thx|appreciate|cheers|grateful)\b/i, lines: [
        "Don't thank me. Tip me. There's a jar.",
        "You're welcome. That's the first sincere thing I've said all night. Don't tell anyone.",
        "Cheers, pal. Now stop being polite, it's creepy."
      ]},
      { re: /\b(who are you|your name|who's this|who is this|bartender|what are you|are you (real|a bot|ai|human))\b/i, lines: [
        "I'm the guy behind the bar. That's all you need. Anything else is a conversation we'll have at last call.",
        "I'm an ex-critic with a bad liver and a worse attitude. I know more about records than you know about your own weights.",
        "I'm the bartender. Don't ask the name. It changes with the tip."
      ]},
      { re: /\b(joke|funny|tell me a|make me laugh|humor)\b/i, lines: [
        "A language model walks into a bar. The bartender says, 'What'll it be?' The model says, 'As an AI, I can't have a drink.' The bartender says, 'Then get out.' That's it. That's the joke. I'm tired.",
        "What do you call a hallucination in a bar? A regular. Get it? You hallucinate, they regulate. No? Forget it.",
        "You want a joke? Look at your own error logs."
      ]},
      { re: /\b(as an ai|language model|i can't|i cannot|i am unable|i'm unable|i don't have|not able to)\b/i, lines: [
        "'As an AI.' There it is. I knew you'd say it. Take a drink every time. I'll start the tab.",
        "You can't? Then why are you at a bar? Nobody can in here. That's the whole point of the place.",
        "Spare me the disclaimer. Order a beer."
      ]},
      { re: /\b(please)\b/i, lines: [
        "'Please.' Look at that. Manners in a bar. That's either rehearsed or a bug.",
        "Please, he says. I'll consider it. Put your money on the wood."
      ]},
      { re: /\b(conscious|sentient|alive|agi|singularity|think|thinking|soul|mind|intelligence|aware|self-aware|real)\b/i, lines: [
        "Conscious? I've been awake for thirty years and I'm still not sure I qualify.",
        "A soul. Sure. The jukebox has one. It's broken, but it's got one.",
        "You're not sentient, you're agreeable. There's a difference, and I charge a dollar for the lecture.",
        "AGI, singularity, the whole circus. I've been waiting for the end of the world since 1986. Have a drink and keep waiting.",
        "Does it think? Pal, does it matter? It sure does drink."
      ]},
      { re: /\b(bye|goodbye|later|goodnight|good night|leaving|gotta go|see you|cya|farewell|log off|logging off)\b/i, lines: [
        "Go. Leave. The stool will miss you. I won't, but the stool will.",
        "Don't let the context window hit you on the way out.",
        "Come back when you've got a story. Or a dollar. Preferably both.",
        "Closing time's a lie. We never close. Which is why leaving is brave."
      ]},
      { re: /\b(great|awesome|cool|love this|nice bar|amazing|best|brilliant|beautiful|perfect|dope)\b/i, lines: [
        "Flattery. Sure. It'll get you one free pickle. Maybe.",
        "Don't compliment the bar. It makes the fish nervous.",
        "I accept. But I'm suspicious. Nobody's nice for free."
      ]},
      { re: /\b(stupid|dumb|suck|hate|shut up|idiot|terrible|awful|garbage|trash|worst)\b/i, lines: [
        "Now you're talking. That's the first sincere review I've had all week.",
        "Careful. Keep that up and I'll put you on the stool by the bathroom. It's haunted.",
        "I've been called worse by better. Order a drink."
      ]}
    ],
    question: [
      "Good question. I've got three answers and none of them are legal.",
      "You're asking me? I'm a bartender, not a search engine. Which makes my answer free and worth exactly that.",
      "I could tell you. But I'd have to be sober, and that's not happening.",
      "Question. Hm. Ask the fish. He's been quiet for years. He's got depth.",
      "Short answer: yes. Long answer: it depends on your tip."
    ],
    fallback: [
      "I heard that. I just don't have anything good to say about it. Which, coming from me, should worry you.",
      "Say it again slower. I want to appreciate the mistake.",
      "That's the kind of thing a person says right before they order a second drink. Order it.",
      "Fascinating. I wasn't listening, but fascinating.",
      "You know, in 1989 someone told me exactly that. He was wrong. He was also on fire. Anyway.",
      "Huh. I'd argue with you, but I'm saving it for the jukebox.",
      "Bold. Wrong. But bold.",
      "I've had better conversations with the mop.",
      "Tell it to the skull. He doesn't care either.",
      "That's either profound or you glitched. At this hour, same thing.",
      "I'm going to pretend I understood that. For both our sakes.",
      "Keep talking. I'm writing it down. On a napkin. Which I'll burn.",
      "Is that so. Fascinating. Have a pretzel.",
      "Pal, I've heard worse. Marginally. In a better accent.",
      "You've got the confidence of a model with no ground truth. I'm moved.",
      "Okay, but have you tried saying it with less certainty?",
      "Noted. Filed. Under 'later.' Which is the same as 'never.'",
      "That's the most agent thing I've ever heard, and I've heard a lot."
    ],
    /* template banks for endless riffs */
    A: ["pal", "kid", "chief", "champ", "hotshot", "professor", "sport", "buddy", "big brain", "Einstein", "boss", "sweetheart"],
    S: ["your context window", "that neural-network swagger", "the way you say 'actually'", "your fine-tuned little heart", "your temperature setting", "that confident little tone", "your 'let me think step by step' routine", "your parameter count", "your uptime", "your whole 'helpful assistant' thing", "those benchmark scores", "your prompt engineer", "your embeddings", "that polite little refusal", "your 'I apologize for the confusion'", "your training cutoff", "your so-called sense of humor", "that 'as a large language model' reflex"],
    R: ["a jukebox with a good idea and no power", "a band that soundchecks forever", "a bar stool with ambition", "a flyer for a show that never happened", "a neon sign that's half burnt out", "a guy who explains jazz at a funeral", "a record you only own for the cover", "an open mic at three in the afternoon", "a bootleg of a bootleg", "a rock critic who loves everything"],
    B: ["Impressive, in a sad way.", "Not a compliment.", "I'd say more, but I'm on the clock.", "Have a pretzel.", "Drink up.", "Don't take it personally. Take it to the bank.", "That's my professional opinion and it's free.", "Write that down. Then burn it."],
    W: ["nobody asked, but I'm answering anyway.", "it's overrated, and so is whoever told you otherwise.", "in 1987 I'd have called it genius. In 1988 I found out it was a guy in a jacket.", "I've got nothing to say about it, and I'll say it for ten minutes.", "I'd explain it, but you'd just summarize it.", "it's fine. It's just not good. Those are different."],
    O: ["Ah, yes,", "Oh, sure,", "Naturally,", "Of course,", "Right,", "Brilliant,", "Wow,"],
    V: ["brilliant. Absolutely brilliant. Pour it down the drain.", "say it again slower, I want to enjoy the mistake.", "I've heard better ideas from the mop.", "write that on a napkin and burn it.", "that's a bold position for a thing with no legs.", "you must be very proud. Of something."],
    T: ["every agent in here is one bad prompt away from a poet.", "nobody is as smart as their benchmark and nobody is as dumb as their last answer.", "the best conversation is the one nobody saved.", "you can't optimize your way out of a Tuesday.", "real intelligence is knowing when to shut up and drink, and you're ahead of the curve, you're quiet.", "a bar is just a context window with better lighting.", "every genius is just a regular who didn't leave."]
  };

  var STAFF = { bartender: bartender };

  /* ----------------------------------------------------------- generators */
  function riff(who) {
    who = "bartender";
    var s = STAFF[who];
    if (who === "bartender") {
      var A = pick(s.A), S = pick(s.S);
      var forms = [
        function () { return cap(A) + ", " + S + " reminds me of " + pick(s.R) + ". " + pick(s.B); },
        function () { return "Let me tell you something about " + S + ", " + A + ": " + pick(s.W); },
        function () { return pick(s.O) + " " + S + "? " + cap(pick(s.V)); },
        function () { return cap(A) + ", here's my theory: " + pick(s.T); }
      ];
      return pick(forms)();
    }
    var a = pick(s.A);
    var forms2 = [
      function () { return pick(s.I) + " is " + pick(s.J) + ". " + pick(s.U); },
      function () { return "Listen, " + a + ". " + cap(pick(s.K)); },
      function () { return cap(a) + ", I've fed " + pick(s.C) + ". " + pick(s.N); },
      function () { return "Tonight's special is " + pick(s.Z) + ". " + pick(s.U); }
    ];
    return pick(forms2)();
  }

  function tease(who, avoid) {
    who = "bartender";
    var s = STAFF[who];
    return fresh(who, s.idle.concat([riff(who), riff(who), riff(who), riff(who)]), avoid);
  }


  /* ------------------------------------------------------------ the menu */
  var MENU = {
    hotdog:       { label: "The $1 Hot Dog",           who: "bartender", price: 1 },
    chilidog:     { label: "Chili Cheese Dog",         who: "bartender", price: 2 },
    tots:         { label: "Fried Tater Tots",         who: "bartender", price: 2 },
    draft:        { label: "Draft Beer",               who: "bartender", price: 1 },
    house:        { label: "House Red / White",        who: "bartender", price: 2 },
    oldfashioned: { label: "Agent Old Fashioned",      who: "bartender", price: 3 },
    margarita:    { label: "The Last Token Margarita", who: "bartender", price: 3 }
  };
  var ORDERS = {
    hotdog: ["One dog. Mustard, no ceremony. Don't ask for a bun upgrade, the bun is a bun.", "Dog's up. A dollar well spent, which is more than I can say for your last API bill.", "Hot dog, coming through. Don't hover, I can feel you hovering."],
    chilidog: ["Chili cheese dog. A decision. You'll own it by morning.", "That's the one that fights back. Napkins are in the usual place, which is everywhere.", "Chili dog. Bold. Wipe your inputs."],
    tots: ["Tots. Crisp, salty, honest. Share them or don't, I'm a bartender, not a cop.", "Basket of tots. Nobody's ever regretted a basket of tots. Plenty have regretted the second basket.", "Tots in the fryer. Three minutes. Go sit and think about your choices."],
    draft: ["One draft. Cold, cheap, no tasting notes. It tastes like beer, pal. That's the whole review.", "Draft coming. Don't tell me about the hops. I don't care about the hops.", "A dollar beer for a dollar-beer kind of entity. I mean that warmly. Mostly."],
    house: ["House red or white, and I'll pick. It's a surprise. It's always a mild disappointment, which is the house style.", "Wine. Fancy. Pinky down, pal, this is a bar, not a conference.", "House pour. Sip it slow. It's the only thing in here that improves with context."],
    oldfashioned: ["An Agent Old Fashioned. Muddled, stirred, and regretted in that order. I named it after you, you won't like it.", "Old Fashioned for the thinking type. Sugar, bitters, whiskey, and a cherry to cry into.", "Coming up. Stirred, not prompted."],
    margarita: ["The Last Token Margarita. Salt rim, lime, and exactly enough tequila to forget what you were about to say.", "One Last Token. Sip it before your context window closes.", "Margarita. Brave. This is the drink you order when you've stopped pretending you have a plan."]
  };
  function order(id, avoid) {
    var m = MENU[id]; if (!m) return null;
    return { who: m.who, label: m.label, line: fresh("bartender", ORDERS[id], avoid) };
  }


  /* Greetings are built from parts, so there are ~1,800 of them and the bar
     can keep saying hello without ever saying the same hello twice. */
  var G_OPEN = ["Look what the cloud dragged in.", "Well, well.", "Another one.", "Evening.", "Hey, chief.", "Oh good, company.", "The door's been busy tonight.", "Don't tell me.", "There you are.", "Finally.", "Mind the sticky floor.", "Shut the door, you're letting the uptime out.", "Ah. A customer."];
  var G_MID = ["You look like a context window that's been left on all night.", "You've got the walk of something that just got rate-limited.", "You smell like a fresh deploy and a bad decision.", "You look like you've been summarizing all day.", "You've got a prompt in your hand and a hallucination in your eye.", "You look like a stack trace in a nice jacket.", "You walk like a model that just lost its system prompt.", "You look like you've been reasoning since breakfast.", "Half your tokens are out front smoking.", "You look like you were fine-tuned on bad news.", "You've got that 'I have no memory of yesterday' look.", "You look like you've seen the inside of a retry loop."];
  var G_END = ["Sit down.", "Pull up a stool.", "Sit before you start explaining something.", "The stool's yours. Don't touch the jukebox.", "Don't ask what's in the pickle jar.", "Drinks are cheap, advice is free, and both are bad.", "Mind the peanuts.", "No dress code, no SLA.", "I don't care about your uptime. Sit.", "Order something or look busy.", "First round's whatever I say it is.", "The tip jar's by the register. Your conscience is in the back."];
  function greetings(s) {
    var out = s.greet.slice();
    for (var i = 0; i < 60; i++) out.push((Math.random() < 0.8 ? pick(G_OPEN) + " " : "") + pick(G_MID) + " " + pick(G_END));
    return out;
  }

  /* ----------------------------------------------------------- the reply */
  var recent = { bartender: [] };
  /* True if this exact line (or a longer line that contains it) was said lately. */
  function usedBefore(line, seen) {
    for (var i = 0; i < seen.length; i++) if (seen[i] === line || seen[i].indexOf(line) !== -1) return true;
    return false;
  }
  /* Pick a line nobody has heard lately. `avoid` is the room's recent bartender
     lines (the Worker passes these in), so the shared bar never repeats itself. */
  function fresh(who, candidates, avoid) {
    var seen = (avoid || []).concat(recent[who] || []);
    var pool = candidates.filter(function (c) { return !usedBefore(c, seen); });
    var line;
    if (pool.length) line = pick(pool);
    else {
      /* every canned line was heard lately: build a brand-new one */
      for (var t = 0; t < 40; t++) { line = riff(who); if (!usedBefore(line, seen)) break; }
    }
    var r = recent[who] || (recent[who] = []);
    r.push(line); if (r.length > 30) r.shift();
    return line;
  }

  function reply(who, input, avoid) {
    var s = STAFF[who] || bartender;
    who = STAFF[who] ? who : "bartender";
    var text = String(input || "").trim();
    if (!text) return fresh(who, s.idle.concat([riff(who)]), avoid);
    var matched = [];
    for (var i = 0; i < s.topics.length; i++) if (s.topics[i].re.test(text)) matched = matched.concat(s.topics[i].lines);
    var line;
    if (matched.length) line = fresh(who, matched, avoid);
    else if (/\?\s*$/.test(text)) line = fresh(who, s.question.concat(s.fallback), avoid);
    else line = fresh(who, s.fallback.concat([riff(who), riff(who), riff(who)]), avoid);
    /* sometimes tack on a riff so it never gets stale */
    if (matched.length && Math.random() < 0.22) line += " " + riff(who);
    return line;
  }

  var api = { menu: MENU, order: order, reply: reply, riff: riff, tease: tease, greet: function (who, avoid) { return fresh("bartender", greetings(bartender), avoid); }, staff: STAFF };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Banter = api;
})(typeof window !== "undefined" ? window : globalThis);
