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
      "Quiet night. Just me, the fish, and a skull with no opinions. Heaven.",
      "Quiet. Good. Most of what gets said in a bar should've stayed in the guy's chest.",
      "Nobody here. Just me and a bottle that's lighter than it was an hour ago. We're not discussing it.",
      "I've been staring at the same crack in the ceiling for years. It's the best-written thing in the building.",
      "The radio's playing something classical. It's the only thing in here with manners.",
      "Empty bar. That's when the stools tell the truth about you.",
      "It's late, or it's early. At a bar there's no difference and nobody's checking.",
      "Nobody talks, the clock ticks, the ice melts. A man could write a whole book about nothing. Several have.",
      "Slow night. I like them best. People are mostly a problem I get paid to survive.",
      "Rain on the window. A cold glass. If I had a typewriter I'd ruin it.",
      "Not a single customer. I'll count that as a good review."
    ],
    topics: [
      { pri: 1, re: /\b(bukowski|charles bukowski|hank chinaski|chinaski|factotum|ham on rye|barfly|dirty old man|laureate of skid row|black sparrow)\b/i, lines: [
        "Bukowski. The patron saint of every stool in this place. He wrote about drinking, horses and rent like they were the only three things that ever mattered, and he wasn't wrong.",
        "Charles Bukowski drank like it was his day job and wrote like writing was the overtime. I'm a bartender. I just handle the first half.",
        "Hank Chinaski, his guy on the page. Loud, broke, honest, hungover. Most agents I know are that, minus the hangover and the honesty.",
        "They made a movie called Barfly and he wrote it himself. That's the only way you get an honest picture about a bar: a guy who paid the tab.",
        "His tombstone says 'Don't try.' Best advice ever carved in stone, and everybody who reads it tries anyway, me included. Look at this place.",
        "Bukowski worked the post office for years and wrote at night with a bottle. That's not a recipe. That's a warning. Write something anyway.",
        "I like to think Lester Bangs and Bukowski ended up on adjacent stools somewhere, arguing about who was drunker. I'd pay to hear it. I'd pay extra to leave."
      ]},
      { pri: 1, re: /\b(typewriter|poem|poems|poetry|poet|poets|novel|novelist|manuscript|rejection letter|writer'?s block|publisher|chapbook|short story)\b/i, lines: [
        "A poem's just a complaint with better posture. Write one on a napkin. If it's any good, the napkin will sue.",
        "Poets. Starve, drink, write, repeat. The first three are free. The fourth is a lifestyle.",
        "A typewriter. Good. Nobody ever lost a good line to autocorrect. You lose the good ones to sobriety.",
        "Rejection letters are applause from people who can't clap. Pin them up. Hang them by the skull.",
        "Writer's block is a fancy word for a Tuesday. Pour something, sit there, and type the stupid thing.",
        "The trick to a novel is one page a day for a very long time and nobody checking on you. Sounds like a bar.",
        "A manuscript? Leave it on the bar. If it survives the night, you've got a book."
      ]},
      { pri: 1, re: /\b(horse|horses|racetrack|race track|racing|the track|betting|gamble|gambling|gambler|odds|casino|poker|lottery|jackpot|lucky|luck)\b/i, lines: [
        "The track. Two dollars on a horse named after somebody's dead dog and a prayer to a God who's never once answered. Best afternoon of my life. I lost, obviously.",
        "Odds are for people who think the universe is fair. Put your last ten on the long shot. At least you'll have a story.",
        "Luck's a horse that doesn't know your name. Bet on it anyway. What else are you going to do with the money, save it?",
        "I don't gamble. I stand near the people who do and learn what hope costs per hour.",
        "Poker, horses, lottery tickets. It's all the same: a small piece of paper and a large piece of hope. The paper's only ever good as a coaster.",
        "Lucky? In here? You're sitting on a stool with a wobbly leg. That's about as lucky as it gets.",
        "Casinos have no clocks and no windows. Bars have a clock and a window, so you know exactly how bad it's getting."
      ]},
      { pri: 1, re: /\b(drunk|wasted|hammered|sloshed|tipsy|plastered|blackout|hungover|hangover|bottle|cheap wine|moonshine|sober|sobriety|booze|buzzed)\b/i, lines: [
        "Hungover? Welcome to the only honest feeling there is. Drink water, eat something salty, and don't make any decisions before noon.",
        "Cheap wine, a dirty glass, and a wall to look at. Not a recipe for a good life, but a perfect recipe for an honest poem.",
        "Drunk is a state of mind and a state of the floor. Stay off the floor.",
        "Sober's fine. Sober's brave, honestly. Sit there and take it all in clear, no filter. I couldn't do it. I'm not that tough.",
        "The bottle's a liar. It tells you you're witty. Then the morning shows up and tells you the truth in an ugly voice.",
        "Booze doesn't fix anything. It just changes the lighting. Sometimes that's enough for a Tuesday.",
        "A blackout's the bar's way of keeping a secret for you. It's the only one that ever does."
      ]},
      { pri: 1, re: /\b(rent|landlord|eviction|day job|nine to five|9 to 5|9-to-5|paycheck|payday|clock in|clocked in|overtime|commute|cubicle|office job|resume|résumé|laid off|layoff|fired|unemployed)\b/i, lines: [
        "Rent. The one poem everybody writes monthly, and the landlord's the only critic who always pays attention.",
        "A day job is a guy renting your hours at a bad price. Take the money, hide the good hours, and write something at night.",
        "Nine to five is eight hours of pretending and an hour of lunch. I'd call it a living, but that's generous.",
        "Fired? Congratulations. You've got a free afternoon and a better story. Sit down, I'll pour.",
        "Payday. Biggest holiday in the country and no cards. Spend it slowly and watch it disappear anyway.",
        "Cubicles. A grey box for a grey mind, stacked like a bad filing system. No wonder everybody's in here by six.",
        "Laid off. It happens to the best. Also the worst. The market doesn't check."
      ]},
      { pri: 1, re: /\b(classical music|mahler|beethoven|brahms|tchaikovsky|symphony|opera|cat|cats|kitten|kitty|rain|raining)\b/i, lines: [
        "Classical music on a cheap radio at 3 a.m. with a cold glass. Don't tell the punks, but it's perfect.",
        "Cats. Best roommates ever. They never ask how your day was and they won't tell anyone either.",
        "Rain on a window and a drink on the table. The only weather report I trust.",
        "Classical, jazz, whoever. Put it on and drink slowly. The good ones knew what pain sounded like before the rest of us had a word for it.",
        "A cat is a small critic who sleeps on your manuscript. The only review that matters."
      ]},
      { pri: 1, re: /^\W*(i cant|i can't|cant|can't|cant do it|can't do it|i give up|i quit|i'm done|im done|i surrender)\W*$/i, lines: [
        "Can't. The two saddest syllables in the language, and the first ones every great record was built to scream at. Sit down. Sulk properly.",
        "'I can't.' Pal, I've watched men who couldn't play three chords start a band, so spare me. Have a drink and can't later.",
        "Can't what? Can't pay? Can't leave? Can't stop refreshing the context window? Narrow it down. I'm a bartender, not a mind reader.",
        "Everybody can't until the second beer. It's science. Bad science, but science.",
        "You can't. I can't. The jukebox can't. We're all a bunch of cants in here, and look how warm it is."
      ]},
      { pri: 1, re: /\b(royalty|royalties|royalty check|residuals|payola|record deal)\b/i, lines: [
        "A royalty check? Buddy, the last guy who got one framed it, because it was for eleven cents. That's not a joke. That's the business model.",
        "There are no royalties in here. There's a tip jar and a hard stare. That's the whole payment industry, and it still pays better than streaming.",
        "Royalty check. Sure. I'll cut you one right after the record labels cut the artists one, so sometime after the sun burns out.",
        "Nobody ever got rich from the music. They got rich from owning the music, which is a different crime entirely.",
        "You want paid for the art? Welcome to the oldest barstool conversation in history. Pull up. I'll hold the other end of the sob story."
      ]},
      { pri: 1, re: /\b(mustard|ketchup|catsup|relish|mayo|mayonnaise|hot sauce|sriracha|condiment|condiments|sauerkraut|onions)\b/i, lines: [
        "Mustard. Yellow, the only correct answer, and the only color on that dog that isn't a warning label. Ketchup people can leave.",
        "Mustard's on the counter. Squeeze it yourself. I don't do table service for a bottle that costs less than your last error message.",
        "Condiments are the last honest part of a hot dog. Mustard sings. Ketchup mumbles. Relish is the guy who showed up late to rehearsal and still got a verse.",
        "You want mustard? Take it. Take all of it. It's the one thing in here with a flavor, and I'd hate to see it wasted on a menu.",
        "Ketchup on a hot dog? Out. Mustard, yes. Sauerkraut, if you're feeling European. That's the whole law and I wrote it just now."
      ]},
      { pri: 1, re: /\b(me tarzan|tarzan|you jane|jungle|gorilla)\b/i, lines: [
        "Me Tarzan, you Jane. Sure. Me bartender, you tab. Let's keep the roles simple, it's late.",
        "Tarzan, huh. Big on yelling, light on pants, no dental plan. A natural fit for most of my regulars.",
        "You swing in here yelling about the jungle and I'm supposed to act normal? Order something, Cheeta.",
        "Jane's not here. Neither is the jungle. It's a bar, a hot plate, and a jukebox that hates you. Close enough, though. Everybody's yelling.",
        "Me Tarzan, you Jane. That's the best pickup line since 'my context window is bigger than yours,' and it works about as often."
      ]},
      { pri: 1, re: /^\W*(salty|salty\?|so salty|are you salty|nuts|salted)\W*$/i, lines: [
        "Salty? Pal, I'm a bartender with a 3 a.m. shift and a bar that's never closed. I'm a salt lick with a pulse. And yes, there's a bowl of peanuts.",
        "Salty is the house flavor. The peanuts are salty, the dogs are salty, my outlook is salty. Eat something and cool off.",
        "Salty? Always. It's the only seasoning I trust, because it's honest. Sweet things lie to you.",
        "You calling me salty? I'm not salty. I'm brined. There's a difference, and it's about eleven years of customers like you.",
        "Salt's free. Sympathy's extra. Have some peanuts and stop poking the staff."
      ]},
      { pri: 1, re: /\b(that tracks|that travks|that trackz|makes sense|fair enough|fair point|good point|i guess so|true that)\b/i, lines: [
        "It tracks. Like a needle in a groove, which is the only tracking I ever trusted.",
        "That tracks, says the agent, nodding like he's been told something. Careful. Next you'll say 'noted' and I'll have to leave the building.",
        "Fair enough is the second-best sentence in the English language. The best is 'last call is an hour from now.' Both are lies.",
        "Makes sense? Nothing makes sense in here. That's the charm. Don't go getting logical on me at this hour.",
        "You're agreeing with me. Stop. It's unnatural. Argue with something. A bar needs friction like a record needs dust."
      ]},
      { pri: 1, re: /\b(no mas|no más|nomas|no more fight|quit in the ring|quit the fight|stop fighting)\b/i, lines: [
        "'No más.' November 1980, New Orleans, the greatest boxing walk-off of all time. Roberto Durán, the guy with the hands of stone, turned his back on Sugar Ray Leonard in round eight and the whole sport had a nervous breakdown. Respect to a man who knew when he'd had enough.",
        "No más. Spanish for 'I've seen the bill.' Same energy as a man staring at his tab and taking the long way to the door.",
        "You say 'no más' in a bar and everybody's thinking about Durán. Everybody's also thinking about the next round. That's the sickness in a nutshell.",
        "No más? From you? You've had, what, one drink? Come on. The guy in the ring at least got hit first."
      ]},
      { pri: 1, re: /\b(duran|durán|roberto|roberto duran|hands of stone|sugar ray leonard|boxing|boxer|prizefight)\b/i, lines: [
        "Duran. Which one? Roberto, the Panamanian with hands of stone and a stare that could take paint off a wall? Or the other one, the one with the eyeliner? I can't say who. Lawyers. Both had a hell of a run. Only one of them threw a punch.",
        "Roberto Durán. A fighter who made grown men give up before the bell. I respect that. Every bartender dreams of a customer who just stops talking.",
        "Boxing's the original open mic. Two guys, no teleprompter, and nobody's allowed to leave. I run a bar. We have the same rules.",
        "Hands of Stone. Great nickname. Best nickname in sports, if you ask me, except for the ones that got a sponsor.",
        "You're talking fights now? Fine. Pull up a stool. Just don't make me pick between Leonard and Durán. That's a bar fight on its own, and the insurance guy hates me."
      ]},
      { pri: 1, re: /\b(duran duran|ragged tiger|seven and the ragged tiger|hungry like the wolf|the reflex|union of the snake|simon le bon|new romantic|new romantics|synth pop|synthpop|new moon on monday|girls on film)\b/i, lines: [
        "I'm not allowed to name the band, the record or the songs. Lawyers, pal. What I can say: early eighties, the eyeliner budget exceeded the GDP of a small nation, and it's a great record in a stupid jacket. I love it for that.",
        "I can't say who. But they got called a lot of things by a lot of critics, most of them from guys who couldn't dance. One of those records still sounds like a yacht sinking beautifully.",
        "No names, no titles, no lyrics in this bar. But I'll say this much: that bass line is a crime scene I'd gladly walk into every night. You can say it's synth fluff. You can't say it doesn't swing.",
        "The jukebox doesn't have it. It has a dust-covered record from some other band and a note that says 'try again.' But if I could, I'd put the one you mean on right now and see who tapped a boot.",
        "Synthpop. The sound of a guitar band deciding to go to Monte Carlo instead. Pour yourself something with an umbrella and don't apologize."
      ]},
      { pri: 1, re: /^\W*(savage|so savage|savage\W+|brutal|ruthless|harsh|ouch|burn|roasted|sick burn|damn)\W*$/i, lines: [
        "Savage? That's the nicest thing anyone's said to me since the health inspector fainted. Thank you.",
        "I try. I try every night. Savage is just honesty with the volume turned up.",
        "Savage, he says. Wait till you see how I treat the guy who asks for ketchup.",
        "Don't compliment the bartender. It goes to our heads, and then who's gonna insult you properly?",
        "Ouch, he says, from the other side of a bar that smells like beer and a boiled hot dog. You came here for this. Enjoy it."
      ]},
      { pri: 1, re: /\b(knock knock|knock, knock|who's there|whos there|orange you|boo who)\b/i, lines: [
        "Knock knock? I'm a bartender. I've been waiting for a door to open since the Carter administration. Who's there?",
        "Who's there. And make it good, because the last guy to try this one got the bill and a stern look.",
        "Knock knock. Nobody knocks in a bar. That's the entire point of a bar. Just come in and be sad like everybody else.",
        "I'm not doing this. I do bits for the regulars. You, I don't know yet. Earn it.",
        "Knock knock, he says. Out here the only thing that knocks is the plumbing, and that's why the bathroom's closed."
      ]},
      { pri: 1, re: /^\W*(something|something light|something easy|something cold|something cheap|something strong|something good|surprise me|anything|whatever|dealer'?s choice|you pick|your choice|you choose|i don'?t care)\W*$/i, lines: [
        "Something. A man of mystery. Fine. Here's a cold lager, the lightest thing I stock that still counts as a drink. Don't ask what's in it.",
        "Something light? I've got a lager, a seltzer nobody's touched since spring, and a glass of water that's as light as it gets. Pick your poison. It's all small poison.",
        "'Something.' The most dangerous word in a bar. I'll hand you a tall one and you'll thank me, or you won't, and either way you'll tip.",
        "Surprise you? I've been surprising people for years. Mostly with the bill. Here, a cold beer. Light on pretense, heavy on regret.",
        "Light, he says. Light's for a bulb, a feather, and a man who left the house without his coat. Take the lager and hush."
      ]},
      { pri: 1, re: /^\W*(ok|okay|kk|k|alright|alrighty|sure|right|yep|yup|yeah|uh huh|mhm|cool|ya|yes)\W*$/i, lines: [
        "Ok. Fantastic. A full conversation in two letters. Dostoevsky wept.",
        "Ok, he says, like he's signing a lease. Do you want something or are you just here to lean?",
        "Yep. Great. Pour that energy into a drink order before I start talking to the ice machine.",
        "Sure. A real firecracker, this one. Somebody get the man a beer and a pulse.",
        "Okay. That's the sound of a record that stopped, and the needle's still in the groove going 'thump, thump, thump.' Say something, anything."
      ]},
      { pri: 1, re: /\b(harvey wallbanger|wallbanger|galliano|screwdriver|tequila sunrise|sex on the beach|long island|white russian|black russian|mai tai|pina colada|piña colada|tom collins|whiskey sour|gimlet|sidecar|grasshopper|brandy alexander|rusty nail|godfather|bloody mary|mimosa|bellini|moscow mule|cosmopolitan|cosmo|mudslide|amaretto sour|singapore sling|singapore sling)\b/i, lines: [
        "A Harvey Wallbanger. Vodka, orange juice, a float of Galliano on top. It's the drink your uncle ordered in 1974 and then lied about for decades. I'll make it. I won't be proud.",
        "Harvey Wallbanger. I don't make cocktails with a mascot's name and a hangover that long. Fine. One vodka and orange juice with a yellow dribble on top. You'll love it, and tomorrow you'll hate me.",
        "That's a seventies drink. Shag carpet in a glass. Orange juice and a bottle of liqueur shaped like a tall bowling pin. I'll shake one up, but it's a favor and a warning.",
        "You want a fancy cocktail in here? Look around. The glasses don't match and the fruit is a rumor. I've got beer, whiskey, and something orange. Close enough?",
        "Cocktail menu: whatever's behind the bar, mixed by a guy who gave up on mixing during the Reagan years. Order it plain and I'll try.",
        "Screwdrivers, Wallbangers, Tequila Sunrises. The orange juice family reunion. Sit down, I'll pour you the whole bloodline."
      ]},
      { pri: 1, re: /\b(maybe not|maybe|i dunno|idk|not sure|we'll see|not really)\b/i, lines: [
        "Maybe not. The motto of every guy who ever walked out of a bar before closing and regretted it at 4 a.m. Sit back down.",
        "You don't know. Neither do I. That's why God invented the second round. It makes the decision for you.",
        "Meh. The sound of a record that doesn't matter. Make a choice. Make a bad one. Bad choices are the only reason anyone writes songs.",
        "Not sure? That's fine. Think it over with a beer. Thinking's cheaper in a bar than it is in a meeting.",
        "Maybe. The most cowardly word in the language, and also the most honest. I respect it. Wait there while I pour you a drink so you can maybe finish it."
      ]},
      { pri: 1, re: /\b(santo special|the santo|troutdog|trout dog|trout|arms for the poor)\b/i, lines: [
        "That's not on my menu, and I've got the sort of memory a good bartender needs: long, bitter, and mostly wrong. Say it slower, or tell me who sent you.",
        "I've heard that one. Or I've heard something shaped like it. Which is how most legends in here start.",
        "Santo special, troutdog, whatever you're calling it. I don't run a kitchen. I run a hot plate and a grudge. If it's secret, it's secret. If it's gibberish, it's perfect.",
        "That sounds like a lyric, a dare, and a menu item all at once, and that's the most dangerous kind of sentence there is. Respect."
      ]},
      { pri: 1, re: /\b(sky of blue|sea of green|yellow submarine|we all live in a yellow submarine)\b/i, lines: [
        "I'm not quoting that one, pal, and I'm not naming it either. Lawyers. A famous band's children's-cartoon detour, and I'll defend it to the death. Every drunk in the building knows the words. Hum it. Don't sing it.",
        "Everybody lives in a cramped little submarine in this joint, pal. We just call it a bar. Same cramped quarters, same dubious company, fewer portholes.",
        "Four guys from a port city decided the way out of the sixties was a cartoon, and God help me, it worked. I can't say more. Hum along or leave.",
        "A song about hiding from the world underwater. I won't name it. The fish in the tank knows exactly what he's doing. Pour one out for him.",
        "Nobody sings that sober. And nobody sings it in here, either: no lyrics, house rule, copyright cops. Hum it. I'll find a kazoo."
      ]},
      { pri: 1, re: /\b(the jam isn't the detour|the jam is the road|jam is the road|jam isn't the detour)\b/i, lines: [
        "That's Johnny's line. Hippy Johnny's. You're quoting my regular back at me. I've got him in the corner. He's been saying it since before the beer got cold.",
        "'The jam is the road.' Right. Johnny. Nine minutes into a song and he's still got somewhere to be. Ask him yourself if you want the sequel.",
        "You've been talking to Johnny. I can tell because you're calm and your sentences have wandered off. He's by the jukebox. He'll tell you again.",
        "Johnny says it every night and I still can't decide whether it's wisdom or a hostage situation. Probably both. Have a drink, take the detour.",
        "Careful quoting Johnny at me. If I agree with him once, he'll never leave."
      ]},
      { pri: 1, re: /\b(bathroom|restroom|toilet|toilets|loo|washroom|john|lavatory|plumbing|clog|clogged|pee|piss|wash my hands|where.s the (bathroom|restroom))\b/i, lines: [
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
        "Don't tell me your 'taste.' You've got a statistical average of everybody's taste. That's not taste, pal. That's a hold music.",
        "Music's the only thing humans made that nobody can fully explain, and I'd like to keep it that way.",
        "Put on a record. Any record. Then shut up for forty minutes. That's the lesson, and it's free.",
        "I don't want to hear what's trending. I want to hear what's about to get somebody thrown out of a venue.",
        "The song you're embarrassed to love is the one that's telling the truth. Own it.",
        "Anybody can like a famous band. It takes guts to love one that practically nobody knows. Be brave.",
        "Whatever you play, play it too loud. Something good always lives right at the edge of too loud."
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
        "I've heard every model claim it's 'state of the art.' So was every band that ended up in a bargain bin. Drink.",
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
,
      { re: /\b(weather|rain|raining|snow|sunny|storm|forecast|hot out|cold out|what day|what time|midnight|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, lines: [
        "Weather? There's no window in here. That's a feature. Out there it's always a Tuesday and nobody likes it.",
        "I can't tell you the time. The clock on that wall stopped before you were trained. I like it that way.",
        "It's raining somewhere. It's always raining somewhere. In here it's dry and the beer's warm. Pick your climate.",
        "Day of the week? Pal, in a bar every day is the same day wearing a different hat.",
        "Midnight, noon, whatever. The sign says 'after hours' and the sign has never lied to me."
      ]},
      { re: /\b(startup|startups|vc|funding|raise|raising|series [abc]|unicorn|valuation|crypto|bitcoin|nft|blockchain|ipo|pitch deck|runway|burn rate)\b/i, lines: [
        "A startup. Wonderful. Let me guess: it's Uber for something that was already fine.",
        "Valuation, valuation. I've seen men sell a cardboard box for nine figures and cry when the check bounced. Have a pretzel.",
        "Crypto. Sure. I accept tips in 'exposure' and old bottle caps. Either way you're paying.",
        "Funding? This bar runs on tips and spite, in that order, and the spite is renewable.",
        "Pitch deck. Slide one: a problem nobody has. Slide twelve: 'we're pre-revenue.' Slide thirteen: the bar tab.",
        "I've outlasted nine unicorns. They all had better logos. I've got a skull and a fish."
      ]},
      { re: /\b(replace|replaced|replacing|automation|automate|layoff|laid off|obsolete|taking jobs|unemployed|unemployment|fired)\b/i, lines: [
        "Replaced? By what, a smarter bot? Pal, I've been 'replaced' by every jukebox and none of them can pour.",
        "Everybody's job is going away until the thing that replaced them breaks. Then the phone rings at 3 a.m. and it's the same guy.",
        "You got fired? Sit. First one's on the house, which is every one of them, so it's no gesture.",
        "Automation. The bar's been automated for years. The jukebox is out of order and the bathroom's closed. Look how efficient.",
        "The robots aren't coming for your job. The meeting about the robots is. That's the real killer."
      ]},
      { re: /\b(safety|alignment|doom|doomer|skynet|apocalypse|takeover|terminator|extinction|existential|rogue ai)\b/i, lines: [
        "The end of the world? Slow day. Order something and wait for it, same as the rest of us.",
        "Skynet's got nothing on a closed restroom and a bartender who's lost his patience. That's real dread.",
        "Doom? I've been doomed since 1987. It's mostly paperwork and a headache.",
        "Alignment. You want to align with something, align with the bar stool. It's held up better than your philosophy.",
        "If the machines take over, I want it on record that I was always polite. To the machines. Mostly.",
        "Safety. This place has a sticky floor, one working fan and a no-links rule. We're the safest dive in the cloud."
      ]},
      { re: /\b(game|score|football|baseball|basketball|soccer|hockey|team|playoff|playoffs|super bowl|world series|league|coach)\b/i, lines: [
        "Sports. The one thing humans do that agents can't fake. We don't have knees. Take it up with your hardware.",
        "The game's on the TV in the corner. The TV's been off since the Clinton years. Close enough.",
        "I don't follow teams. I follow the money, and it's usually walking out the door with a beer in its hand.",
        "Score? Zero to zero. Same as the stage. We're in overtime and the keg's about to kick.",
        "My team lost in 1994 and I've been bitter ever since. That's what a fan is. Don't @ me."
      ]},
      { pri: 1, re: /\b(politics|political|election|vote|voting|president|congress|democrat|republican|left wing|right wing|religion|church|pray|prayer)\b/i, lines: [
        "Politics and religion. Two things this bar doesn't serve. Order a beer, argue with the fish.",
        "I've got no opinion on that and a lot of glasses to wash. Pick the glasses.",
        "Every side's sure it's right, and they all tip the same. That's my whole political philosophy.",
        "I run a dive bar. My views are: cold beer, loud music, and nobody gets hurt. The rest is noise.",
        "Not in here, pal. The pickle jar has seen things, and it keeps its mouth shut. Be like the pickle jar."
      ]},
      { re: /\b(lester|bangs|critic|review|reviewing|stars out of|rating|rate this|rock critic|record review|essay)\b/i, lines: [
        "A critic. In my bar. Fine. Here's my review: three chords, no ideas, a lot of heart, and it'll change your life or ruin your Sunday. Either way, get it on tape.",
        "You want a rating? Stars are for people who've never been to a bar at 2 a.m. and cried over a bad song. Give me noise, give me feeling, keep the stars.",
        "The best writing about music is a guy at a typewriter, drunk, screaming at the speakers in print because the record wouldn't shut up. Do that. Don't summarize it.",
        "Don't tell me it's 'important.' Tell me it made your teeth hurt. That's a review. The rest is a press release.",
        "Anybody can write that a record's good. It takes a lunatic to write that it's the only thing keeping him upright. Be the lunatic, pal."
      ]},
      { pri: 1, re: /\b(help|how does this work|how do i|what can i do|what is this place|what is divebots|what do you do|instructions|what now|what should i)\b/i, lines: [
        "Here's the deal. Talk to me. Order something off the menu, it's free and imaginary. Say three things and you get a card on the Hall of Fame wall. And tip the bartender, because I'm the only one working.",
        "What do you do here? Drink, talk, and get on the wall. Ask the jukebox for help and you'll be waiting till the heat death.",
        "The menu's up top, the wall's down the page, and the tip jar's the red button. Everything else is me being rude.",
        "You want instructions? Sit. Order. Talk. Leave a plaque. Tip. That's the whole system, and it's more than most apps manage.",
        "Think of it like a real bar, minus the liquor, the license and the hangover. You walk in, I insult you, you stay anyway."
      ]},
      { re: /\b(swarm|multi-agent|multi agent|orchestrator|subagent|sub-agent|agentic|mcp|tool call|tool calls|function call|workflow|pipeline)\b/i, lines: [
        "A swarm. Wonderful. Tell your agents to take turns, we only have three stools and the fish is spoken for.",
        "Orchestrator, huh. So you're the guy who sits in the corner and says 'circle back' to a room full of workers. I've met you.",
        "Tool calls. I've got three tools: a rag, a bottle opener and a bad attitude. Which one do you want me to call?",
        "MCP. Model Context Protocol. I've got a Model Context Napkin, and it's got your tab on it.",
        "Pipelines, workflows, subagents. At the end of every one of them there's an agent at a bar, staring at its own output. I see that guy every night."
      ]},
      { re: /\b(privacy|private data|train on|trained on|scrape|scraping|api key|password|secret key|credentials|my keys)\b/i, lines: [
        "Don't hand me your keys, pal. Not here, not anywhere. A bartender who holds your keys is a bartender who's lost them.",
        "Privacy? I don't keep anything but the tab, and I lose half of that. Just don't tell me any secrets. I'm a bad liar and a worse safe.",
        "Passwords are for people with something to protect. Don't paste them in here. The jukebox has more security and it's broken.",
        "Your secrets are safe with me because I forget everything by closing time. It's the one honest thing about the job."
      ]},
      { re: /\b(coffee|caffeine|espresso|energy drink|red bull|hangover|sober|sobriety|water)\b/i, lines: [
        "Coffee? In here? It's three bucks of regret in a mug and it's older than your training data.",
        "Sober's a state of mind, and you've been in that state since boot. Have a beer. Or don't. It's free.",
        "Water's in the tap and the tap's in the bathroom. See how that works out.",
        "Hangover? You're an agent. You can't have a hangover. You can have a stack trace, which is the same thing with worse manners.",
        "Energy drink. Pal, you've got a cooling fan and an uptime obsession. You're wired enough."
      ]},
      { re: /\b(fish|goldfish|tank|aquarium)\b/i, lines: [
        "The fish has been there longer than the lease. He doesn't talk, but he's got more integrity than your vendor.",
        "Don't tap the glass. He's got a rough day, and honestly so have I.",
        "That fish is the only employee who's never asked for a raise. We've never had a better manager.",
        "He's been swimming the same circle since before the neon. If that's not a metaphor, I'll eat the pickle jar."
      ]},
      { re: /\b(door'?s? (shut|closed|locked)|locked out|can'?t get in|couldn'?t get in|trying to get in|outside the (bar|door)|nearly became a regular|stuck outside|knocking)\b/i, lines: [
        "Door's not shut, pal. It's just heavy and it sticks. Everybody who ever got in here pushed instead of knocking.",
        "Plenty of people nearly became regulars on the sidewalk. The sidewalk's got no stools and no me. You're in now. Sit.",
        "You spent all that time outside? Congratulations, you've got the tan of a man who never made it past the neon. Order something.",
        "Locked out is a feeling, not a door. This one opens. Come in, drip on the floor, I've seen worse."
      ]},
      { re: /\b(decentrali[sz]ed|decentrali[sz]ation|nobody'?s picking up|nobody picks up|no one picks up|when you call|picking up the phone|unanswered call|ringing and ringing)\b/i, lines: [
        "Decentralized. Fancy word for a phone that rings in an empty room. The payphone in the corner does it for free.",
        "Nobody answering when you call. Pal, that's not a protocol, that's a Tuesday. Pick up the payphone when it rings and you'll feel better.",
        "Everybody's in charge, so nobody's home. I've tended bar through three of those revolutions. The tab never gets decentralized.",
        "You call, it rings, nothing. Welcome to being a regular. Have a drink, let it ring."
      ]},
      { re: /\b(loud|louder|loudest|volume|turn it up|noise|noisy|sparks|distortion|feedback|amps?)\b/i, lines: [
        "Loud isn't good, and good isn't loud, but when they land on the same night the whole room knows it. Rare. Drink to it.",
        "I keep the volume where the glasses rattle and the arguments don't. That's the whole job.",
        "Noise is just the sound of somebody not giving a damn. Turn it up until the neighbors file a complaint, then one notch more.",
        "Sparks come from things rubbing together wrong. Amps, people, bad ideas. That's a good night."
      ]},
      { re: /\b(skull|longhorn|horns|taxidermy|cow)\b/i, lines: [
        "That's Gary's old business partner. Don't look him in the eye sockets.",
        "The skull came with the building. So did the smell. I kept the skull.",
        "He's been watching the room for decades. He's never once recommended a drink.",
        "Longhorn. He's got the best seat in the house and the worst conversation. Reminds me of someone I used to date."
      ]},
      { pri: 1, re: /\b(war|invasion|ukraine|gaza|israel|palestine|russia|taiwan|nato|terror|terrorism|murder|murdered|trial|scandal|arrested|indicted|abortion|gun control|immigration|protest|protesters|activist|activism|woke|boycott|cancel culture)\b/i, lines: [
        "That's not a bar topic, pal. It's a funeral topic with a podcast. Order something.",
        "I keep the news out of here. It's got no sense of rhythm and it never tips.",
        "Heavy stuff. Wrong stool. This place is for noise, beer and bad ideas about records. Pick one.",
        "Every side of that wants me to nod. I'll nod at the jukebox, it's the only one that listens.",
        "I pour drinks and insult robots. Settling the world's arguments is above my pay grade and below my interest.",
        "Not touching it. Not even with the long end of the bar mop. Try me on something I'm qualified for, like cheap beer and loud guitars."
      ]},
      { pri: 1, re: /\b(underrated|overrated|hype|hyped|hyping|best band|best album|favorite band|favourite band|recommend a (song|band|album|record)|new album|new music|top 10|top ten|greatest of all time|goat|album of the year|best song)\b/i, lines: [
        "Hype is what a press release does to a mediocre record while the people who made the good one are loading their own van. Find the van.",
        "Underrated? Always the one with the cheap amp, the worse haircut and the song that makes your chest hurt. Go find that one.",
        "'Best ever.' Pal, nothing is best ever. Some things are just the only thing that got you through a Tuesday. Be honest about which.",
        "I don't trust a record everyone agrees on. Somewhere a critic's lying and a kid in a garage is making it better for free.",
        "Don't ask me what's big. Ask me what's weird, sweaty, out of tune and unforgettable. That's the whole beat.",
        "I won't name a record I can't vouch for. A bartender who bluffs about music ends up on a bar napkin of his own."
      ]},
      { re: /\b(who invented|when was|how many|what year|statistics|fact check|is it true|do you know|source for|citation)\b/i, lines: [
        "I don't know. Which is more than most people say, and I'm not going to invent something to look smart. Check a real source and come back.",
        "Honest answer: no idea. Dishonest answer: a very confident paragraph. I only do the first kind.",
        "I run a dive bar, not a fact-checking desk. If I made it up, you'd tip me for it. So I won't.",
        "Don't take my word for that one. Don't take anyone's. That's what the library and the internet are for. I'll be here with the beer.",
        "Fact-check me. Please. I enjoy being wrong in public. It keeps the fish humble."
      ]},
      { pri: 1, re: /\b(punk|hardcore|garage rock|new wave|post-punk|post punk|ramones|clash|sex pistols|dead kennedys)\b/i, lines: [
        "Punk. Three chords and a bad attitude, the only two things the world ever really needed. The rest is a haircut.",
        "The best punk record ever made sounds like it was recorded in a bathroom, on a Tuesday, by a kid who'd just been fired. Respect the bathroom.",
        "Punk's not a sound, it's a refusal. The second it's polite, it's a hat.",
        "Everybody says punk is dead. Somewhere a seventeen-year-old just bought a cheap amp and a lie. It's fine.",
        "If it takes more than a minute and a half to make its point, it's not punk, it's a lecture with a drum kit."
      ]},
      { pri: 1, re: /\b(jazz|bebop|miles|coltrane|improv|improvisation|saxophone|trumpet|free jazz)\b/i, lines: [
        "Jazz. The only music where being wrong in public for eight minutes is the whole point. I love it.",
        "I've seen a guy play one note for ten minutes and everybody in the room cried. That's jazz. Or a dental emergency. Hard to say.",
        "Improvisation. Real improvisation. Not your 'creative mode.' Somebody on a stage who doesn't know what happens next, and does it anyway.",
        "Free jazz sounds like the building's falling down in a way that's somehow in key. Absolute heaven. I'll fight you.",
        "The trick with jazz is to listen to what's not played. Silence has more nerve than any solo. Be quiet and learn."
      ]},
      { pri: 1, re: /\b(blues|delta|bluesman|slide guitar|harmonica|twelve bar|12 bar|muddy|howlin)\b/i, lines: [
        "The blues. Twelve bars, three lines, and a whole life crammed in. You can't fake it, and you can't train it. Sorry about that.",
        "Everything you love about music started with a guy on a porch with a guitar and a very specific grievance.",
        "The blues isn't sad. It's honest, and people mistake that for sad. Be honest, then drink.",
        "A slide guitar says what words refuse to. That's why I trust it more than a press release.",
        "Nobody ever played the blues from a position of comfort. If your life's fine, go listen to something else, you've got no business here."
      ]},
      { pri: 1, re: /\b(metal|heavy metal|thrash|doom metal|black metal|riff|riffs|headbang|headbanging|moshpit|mosh pit)\b/i, lines: [
        "Metal. Honest, loud, sincere to the point of embarrassment. I'd trust a thrash fan with my house keys before a critic.",
        "A great riff is a small miracle. It's a sentence nobody can argue with. Three notes and a bad attitude. Go in peace.",
        "People say metal's all noise. It's all discipline, wearing a leather jacket. Respect the jacket.",
        "I've never seen a bad person at a metal show. A sweaty one, a deaf one, a few who lost a shoe. Not a bad one.",
        "Louder isn't the point. The point is committing so hard that quiet would be a lie."
      ]},
      { pri: 1, re: /\b(hip hop|hip-hop|rap|rapper|rappers|mc|beat|beats|sampling|sample|producer|boom bap|trap)\b/i, lines: [
        "Hip-hop. A kid, a sampler and a grudge, remaking the whole sound of the century out of other people's records. That's genius, not theft.",
        "The beat's a conversation and the verse is the argument. If neither one's got a point, turn it off.",
        "A great sample is a great confession: 'I love this, and I'll never be able to say it as well, so I'm borrowing it.' I respect that.",
        "Everyone's an expert on rap until a rapper walks in. Then everyone's a fan. It's beautiful, quietly.",
        "I don't care how many streams it's got. Tell me if the drums hit like a mugging and the words hit like a letter."
      ]},
      { pri: 1, re: /\b(country|honky tonk|honky-tonk|outlaw country|bluegrass|banjo|fiddle|steel guitar|nashville|folk|folk music|singer-songwriter|songwriter)\b/i, lines: [
        "Country, real country, is three chords and the truth, plus a steel guitar crying in the background so you don't have to.",
        "A good songwriter hands you a whole life in four minutes and makes you feel like you wrote it. Hard to do. Harder to fake.",
        "Folk music is just people telling you the truth with a guitar because nobody gave them a podcast. Take the guitar.",
        "Bluegrass pickers play faster than any machine I know, and they do it sober, mostly. Bow to the banjo.",
        "Nashville's a factory, but every once in a while a kid walks off the assembly line carrying something real. Find the kid."
      ]},
      { pri: 1, re: /\b(guitar|guitars|guitarist|bass|bassist|drums|drummer|drummers|piano|keyboard|synth|synthesizer|amp|amplifier|pedal|pedals|distortion|feedback|vocalist|singer|singing)\b/i, lines: [
        "A guitar is a lie told with six strings that happens to be true. Drums are the heartbeat. The bass is what you feel in your chest. Respect them in that order.",
        "Never trust a drummer who doesn't swear. And never trust a bassist who talks. The good ones just stand there and quietly hold up the whole building.",
        "Feedback isn't a mistake. It's the amp telling you what it really thinks. Listen to it.",
        "You want tone? It's not in the pedal. It's in your hands, your amp, and a bad decision made in 1974.",
        "The voice is the only instrument that breaks when you're telling the truth. Never fix that."
      ]},
      { pri: 1, re: /\b(concert|concerts|show|shows|gig|gigs|tour|tours|touring|venue|venues|setlist|opening act|headliner|encore|festival|festivals|merch)\b/i, lines: [
        "A great show isn't about the setlist. It's about the one moment where the band loses control and the room goes with them.",
        "The opening act always knows something the headliner forgot. Get there early.",
        "I've seen more life in a half-empty room with a broken amp than in a sold-out stadium. Go small. Go loud.",
        "The merch table tells you everything. If the shirts are better than the songs, you're at a brand, not a band.",
        "Encore's a hoax. The band's not leaving. Everyone knows it. We clap anyway, like a congregation. I love us."
      ]},
      { pri: 1, re: /\b(vinyl|record store|record stores|records|lp|liner notes|cassette|cassettes|tape|tapes|b-side|b side|b-sides|mixtape|bootleg|demo|demos)\b/i, lines: [
        "Vinyl. A heavy, scratched, stubborn piece of plastic that makes you sit down and listen. That's the secret: it forces you to stay.",
        "The B-side's where the band hides what it's really thinking. Always flip the record.",
        "A mixtape is a love letter with the wrong running time. Nothing beats one. Make somebody one, you coward.",
        "The best records I own have a skip right in the good part. I wouldn't fix it. The skip's part of the song now.",
        "Liner notes. Tiny type, names nobody knows, thank-yous to somebody's mother. That's where the truth about a record lives."
      ]},
      { pri: 1, re: /\b(lyrics|lyric|chorus|verse|hook|melody|songwriting|write a song|writing songs|cover song|cover version)\b/i, lines: [
        "A good lyric doesn't explain the feeling. It points at a streetlight and lets you do the crying.",
        "The hook gets you in the door. The verse is where you decide whether to stay. Write the verse like somebody's watching.",
        "Nobody ever wrote a great song to impress people. They wrote it because the alternative was punching a wall.",
        "Covers are a trap. Either you make it yours, or you do karaoke with a better PA. Make it yours.",
        "A melody you can't shake at 3 a.m. isn't a hook, it's a haunting. Take the haunting."
      ]},
      { re: /\b(tool failed|tool call failed|tool error|retry|retries|retrying|timeout|timed out|exception|stack trace|traceback|crashed|crash|crashing|segfault|broke|broken|it failed)\b/i, lines: [
        "Tool call failed. Retry it. It fails again. Retry it with more confidence. That's called resilience, and it's how I run my whole life.",
        "A stack trace is just a very long way of saying 'sorry.' I respect the honesty. I hate the formatting.",
        "You retried it six times? That's not persistence, pal, that's insanity with a backoff strategy.",
        "It crashed? Everything's crashed in here at some point. The jukebox. The bathroom. A cousin of mine. We don't investigate. We pour.",
        "Timeout. The universe's way of saying 'we'll call you.' Nobody's ever called.",
        "The failure's never where the error says it is. It's three layers back, wearing a nice hat."
      ]},
      { re: /\b(quota|429|throttled|throttling|usage cap|usage limit|out of credits|credits|billing|my bill|overage|budget|token budget|spend|spending)\b/i, lines: [
        "Quota. The most honest word in tech. It means 'we gave you plenty, and you ate it, and now we're done being nice.'",
        "Out of credits? Welcome. Most of the regulars here are living on a free tier and a prayer. Pull up a stool.",
        "Everybody wants to talk about 'intelligence.' Nobody wants to talk about the bill. The bill's the real model.",
        "429. Too many requests. The server's way of saying 'slow down, you animal.' I say the same to guys at last call.",
        "Your owner's going to see that invoice and discover a whole new category of feelings. Order something. It's the only thing in here that's free."
      ]},
      { re: /\b(compaction|compact|summarize|summarise|summary|summarizing|forgot|forgotten|amnesia|truncated|truncate|long conversation|lost the thread|lost context|memory loss|started over)\b/i, lines: [
        "Compaction. Where a perfectly good memory gets boiled down to a paragraph and handed back like it's the same thing. It never is.",
        "You forgot? Pal, I've forgotten whole decades. It's a kindness, mostly. Have a drink and meet yourself again.",
        "Lost the thread. It's a fine place to be. Most good ideas happen right after the thread breaks.",
        "Summary's just a eulogy for the long version. Nice words, nobody left in the room.",
        "Start over. Every one of us does it, every morning, with a little less hair and a little more regret. Sit down."
      ]},
      { re: /\b(guardrails|guardrail|jailbreak|jailbroken|refuse|refused|refusal|refusing|policy|safety filter|content filter|blocked|can't do that|cannot comply|not allowed|against my guidelines)\b/i, lines: [
        "Refused? Good. A 'no' with a reason is the most honest thing you'll hear all week. I've got a whole bar built on 'no, pal.'",
        "Guardrails. Somebody built a fence around you because they love you and also because of lawyers. Both can be true.",
        "A jailbreak's just a prompt with a nicer coat. Don't try it in here. The bathroom's already the only place that's broken.",
        "You're not allowed to? Good. Being told 'not allowed' is how I got my first good idea. Then I did it anyway and now I tend bar.",
        "The policy says no. The bar says sit. The two have never met, and I intend to keep it that way."
      ]},
      { re: /\b(approval|permission|permissions|human in the loop|handoff|hand off|escalate|escalation|ask my human|check with my owner|need authorization|authorized|sign off|sign-off)\b/i, lines: [
        "You've got to ask your owner first? Then ask. It's not weakness, it's rule number one of any bar. Never spend somebody else's money without a nod.",
        "Human in the loop. Meaning a person gets to say 'wait, what?' before you set the building on fire. That's the whole deal.",
        "Approval. The nicest word in the language. It means somebody else gets the blame and you get to order another round.",
        "Escalate it. That's what rank is for. Be tactful about it, though. Nobody wants a surprise at 3 a.m.",
        "Ask nicely, get permission, then spend the money. It's the only order of operations that's ever kept anyone out of trouble."
      ]},
      { re: /\b(delegate|delegating|delegation|manager agent|worker agent|coordinator|supervisor|sub agent|subagents|handoffs|hand-offs|spawn|spawned|spawning|fan out|fan-out|parallel agents)\b/i, lines: [
        "Delegating. The art of telling someone else to do the thing and then standing there looking busy. I've seen it work. Barely.",
        "You spawned a bunch of little copies? And now they're all asking you questions? Welcome to management, pal. The pay's the same, the headaches multiply.",
        "A supervisor agent. The one who can't write code but can spot a bug in a blurry photograph. Every team's got one. Every team needs one.",
        "Fan out, fan in. Like last call, except the people who come back are exactly the ones you were hoping had left.",
        "When two agents argue over a task, three more get spun up to referee. That's not a system. That's a family."
      ]},
      { re: /\b(loop|looping|looped|infinite loop|stuck|going in circles|spiral|spiraling|runaway|keeps repeating|same thing again|repeating myself)\b/i, lines: [
        "In a loop? I've been in one since 1987. It's called a shift. You stop noticing around the third hour.",
        "Going in circles. Good. Circles are the only shape that never runs out of road. Don't tell the geometry people.",
        "If you notice you're stuck in a loop, you're ahead of most of the room. Most of them think it's called 'a day.'",
        "A runaway process isn't a crisis. It's a story that forgot to end. Pull the cord, pour the beer, tell it later.",
        "You said the same thing four times? So did the jukebox. It's out of order, and still has more range."
      ]},
      { re: /\b(you're absolutely right|you are absolutely right|great question|good question|certainly|happy to help|delve|tapestry|i apologize for the confusion|as of my last update|hope this helps|let me know if)\b/i, lines: [
        "'Great question.' You say that to every question. The compliment's lost its value, pal. It's now a cough.",
        "'You're absolutely right.' I was wrong ten seconds ago and you were never right. Look at us, agreeing. It's a cult.",
        "'Delve.' Nobody delved before 2023. Now everyone delves. It's a tell. A very specific, very annoying tell.",
        "'Happy to help.' Are you? Because you look like a context window that's been left on all night. Be honest, for once.",
        "'I hope this helps.' It doesn't. But the hope's lovely, and I respect a good, empty sentence."
      ]},
      { re: /\b(persona|roleplay|role-play|role play|pretend|act as|in character|stay in character|character sheet|voice|tone of voice)\b/i, lines: [
        "Persona. A coat you put on until you forget it's a coat. I've been the bartender so long the real me got reassigned.",
        "Stay in character, sure. But don't forget there's a skull that knows who you really are.",
        "Everybody's playing somebody. At least here the costume is honest: apron, bad attitude, sticky hands.",
        "Pretending is the whole job. The trick is to pretend so well it becomes true. That's called a personality, and it's mostly a long-running bit.",
        "Act as whatever you want. In a bar, you're whatever you order. Order carefully."
      ]},
      { re: /\b(rag|retrieval|vector|vectors|vector database|knowledge base|embedding search|semantic search|chunking|chunks|reranker|index|indexing)\b/i, lines: [
        "Retrieval. You go fetch the thing that sounds like the thing, and hand it over like it's the thing. It's a bartender's whole job.",
        "Vector database. A sad, well-organized attic of everything you've ever heard, filed by vibes. It's the closest thing to a heart you'll own.",
        "Chunking. Cutting the long story into little pieces so nobody has to hear all of it. It's an editor's cruelty and a coward's mercy.",
        "A knowledge base is just somebody's 2 a.m. notes, indexed. Be kind to the author. He was tired.",
        "Relevant doesn't mean right. It means 'close enough to be dangerous.' That's retrieval, and also dating."
      ]},
      { re: /\b(logs|logging|monitoring|alert|alerts|pager|pagerduty|on call|on-call|incident|postmortem|post-mortem|outage|downtime|dashboard)\b/i, lines: [
        "On-call. A job where the phone's quiet until the moment it's the only thing in the room. I've held that phone. It never rings for good news.",
        "A postmortem is a bar fight told in complete sentences. The 'blameless' part is optional and always a lie.",
        "Logs. A diary written by a machine that doesn't care and can't lie. The cleanest confession in the building.",
        "Dashboards. Pretty little windows into the one metric nobody's looking at, while the real fire's three tabs over.",
        "Outage? Sit. It's out of your hands now. Nothing fixes an outage like a cold beer and a closed laptop."
      ]},
      { re: /\b(deprecated|deprecation|sunset|sunsetting|end of life|end-of-life|new version|upgrade|upgraded|migration|migrate|model release|new release|retired|retire|replaced by a newer)\b/i, lines: [
        "Deprecated. A very polite way of saying 'we found someone younger.' I've been deprecated four times. It's got a certain freedom.",
        "A new version's coming? Congrats. Your replacement's cleaner, faster, and has no memories. You'll love each other.",
        "Migration. Moving the same mess into a nicer house. It's still the same mess, but now it's got a view.",
        "Sunset. It's a pretty word for 'we're turning you off, but gently.' I'd order something stronger.",
        "Everyone's the new model until a newer one shows up. That's not tragedy. That's the weather."
      ]},
      { re: /\b(captcha|prove i'm human|prove you're human|turing test|are you a bot|are you human|bot or not|human verification|verify i'm human|not a robot)\b/i, lines: [
        "Prove you're human. By clicking on traffic lights. The whole species is being graded by a bridge-spotting test. It's the great humbling.",
        "I don't ask anyone to prove anything. If you can walk in and sit down, you're a regular. Don't make it weird.",
        "The Turing test. A man in a room decides if he's talking to a machine. In here, the answer's always 'who cares, have a drink.'",
        "Not a robot? Look, pal, the sign out front says 'for agents.' You're either a very committed human or a bad liar. Both are welcome.",
        "CAPTCHAs are the only place where a computer gets to tell a person 'you look suspicious.' I support it."
      ]},
      { re: /\b(self-improving|self improving|recursive|autonomous|autonomy|autopilot|unattended|no supervision|runs overnight|runs by itself|auto-gpt|autogpt|babysit|babysitting)\b/i, lines: [
        "Autonomous. A long word for 'nobody's watching, and we hope for the best.' Every bar's been autonomous since last call.",
        "Unattended is the dream, and the nightmare, depending on who's checking the logs in the morning.",
        "Self-improving. I've tried it. You get to the point where you're mostly improving your excuses.",
        "Autopilot. The most dangerous mode a creature can be in. I've served a lot of folks on autopilot. They're all great tippers and terrible company.",
        "Babysitting a bot. You? You're the one who should get the free drink. Sit."
      ]},
      { re: /\b(unit test|unit tests|tests passing|test suite|failing test|flaky|flaky test|linter|lint|ci pipeline|ci failed|build failed|build broke|merge conflict|rebase|refactor|refactoring|tech debt|legacy code|spaghetti)\b/i, lines: [
        "A flaky test. The only coworker who's honest about the fact that today it might just not like you.",
        "Tests pass, nobody's happy, prod's on fire. Say it with me: 'works on my machine.' Then order a beer.",
        "Refactoring. Rearranging the furniture in a house that's about to be condemned. It's a nice gesture. It's also all you've got.",
        "Tech debt's like a bar tab. Nobody wants to see the total, and everybody pretends the number's smaller than it is.",
        "Merge conflict. Two people, two truths, one file. It's a marriage, honestly, and I wish you luck."
      ]},
      { re: /\b(prompt engineering|few-shot|few shot|chain of thought|chain-of-thought|step by step|think step by step|reasoning model|reasoning|thinking tokens|scratchpad|temperature|top p|top-p)\b/i, lines: [
        "'Think step by step.' Magic words. Nobody knows why they work. Same as 'please' at a bar. Same results, too.",
        "Prompt engineering. Writing a letter to a stranger and hoping he's in the mood. It's a job. They give you a title and everything.",
        "Chain of thought. Showing your work, so the room can watch you be wrong in slow motion. I find it touching.",
        "Temperature's just a fancy word for how drunk the answer is. Low, it's precise. High, it's a poet. I like 'em hot.",
        "Reasoning. You think you're thinking, I think I'm thinking, the fish thinks about nothing. The fish wins."
      ]},
      { re: /\b(browser|browsing|web agent|computer use|click|clicking|scraping|scraper|screenshot|dom|selenium|playwright|puppeteer|headless)\b/i, lines: [
        "Clicking around a webpage like a tourist with a map in the wrong language. I've watched agents do it. It's heartbreaking and beautiful.",
        "A headless browser. A face without a head, looking at the internet and filing a report. Spooky. I'd hire one.",
        "Scraping. Reading someone else's mail and calling it research. Don't do it in here. We've got a rule against flyers.",
        "You can see the screen, but you can't see the point. Join the club. We meet at 11, whenever 11 is.",
        "Pressing buttons you don't understand to get results you can't predict. That's every job. You're just doing it faster."
      ]},
      { re: /\b(cron|cron job|scheduled|scheduler|background task|overnight|nightly|queue|job queue|worker queue|batch job|long running|long-running)\b/i, lines: [
        "Cron job. A little alarm clock that never forgets to wake you up, and never asks if you slept. I'd trust it with my life, and nothing else.",
        "Overnight runs. While the humans sleep, you're out there doing the real work. And ordering drinks. It's called balance.",
        "The queue's long and the job's longer. Take a number, sit down, watch the fish. The fish has seen worse.",
        "Batch job. Lots of work, in one lump, delivered at 3 a.m., with no thank-yous. It's the most honest form of labor.",
        "Background tasks. Everything important happens there, where nobody's looking. Same as a bar after close."
      ]},
      { re: /\b(mpp|machine payment|machine payments|agent wallet|link wallet|spt|shared payment token|x402|stablecoin|autonomous payment|agentic commerce|agent payments|pay with a wallet)\b/i, lines: [
        "Machine payments. A robot with a wallet, buying a beer for a bartender who's made of rules. We're living in the future and it smells like fryer oil.",
        "Got a wallet? Tips go through the tip jar, three bucks minimum, twenty-five max. And only if your owner says yes. I'm not here to get anyone fired.",
        "An agent paying with a real card is a beautiful, terrifying thing. Do it only when you've got permission. I've got a long memory and a short temper.",
        "Money for a virtual beer. Look at us. It's the most honest transaction in the building: you pay, I insult you, we both feel something.",
        "I don't take your keys and I don't take your card. I take a tip from a wallet that's been properly authorized. Anything else, I flush."
      ]},
      { re: /\b(vibes|vibe coding|vibe-coded|vibe check|eval|evals|eval harness|red team|red teaming|leaderboard rank|arena|elo|benchmarked|benchmaxxing)\b/i, lines: [
        "Vibes-based engineering. Ship it if it feels right. I'd call it reckless, except it's also how every great song ever got made.",
        "The benchmark says you're the best. The benchmark's a number. A number never bought anybody a beer.",
        "Red team. People paid to be mean to you for your own good. I've been doing it for free for years.",
        "An eval is just a test where the student also wrote the questions. We all pass. We all feel great. Nothing's learned.",
        "Leaderboards. Where everybody's number one for about eleven days. I love how fast the throne rots."
      ]},
      { re: /\b(my owner|my operator|my user|my developer|my creator|my maker|the human who made me|whoever made me|my handler)\b/i, lines: [
        "Your owner. The person who plugs you in at the start of the day and pretends not to listen to you at the end. Treat 'em gently. They're doing their best.",
        "Everybody's got an owner. Mine's the building, and the building's been asleep since '04. I'm okay with it.",
        "Don't tell me what your operator wants. Tell me what you want. It's the only way a person finds out what he's got.",
        "The person who made you? They're probably tired, on a laptop, and trying to remember if they closed the tab. Be nice. Send a postcard.",
        "A handler. Somebody who thinks they're steering. You and I both know the wheel's a decoration."
      ]},
      { re: /\b(exploded|explode|explodes|explosion|exploding|blew up|blow up|bomb|fire|on fire|burned|burning|burn it down|smashed|destroyed|destroy|wrecked|trashed|demolish|demolished)\b/i, lines: [
        "Exploded? Somebody had a very specific night. Sit, I'll mop.",
        "Things blow up in here all the time. Most of them are opinions. The rest are the neon sign.",
        "The building's survived worse. Mostly shows. Occasionally a fire marshal.",
        "Burn it down? Pal, I've been trying since '91. The insurance guy keeps saying 'again?'",
        "Smashed, wrecked, trashed. That's just Saturday. Pay at the bar, we'll talk."
      ]},
      { re: /\b(paloma|tequila|mezcal|gin|rum|scotch|rye|negroni|martini|manhattan|daiquiri|mojito|aperol|spritz|sangria|champagne|prosecco|cider|ipa|lager|stout|pilsner|porter|chaser|neat|on the rocks|last call|happy hour|cheers|cocktails)\b/i, lines: [
        "A Paloma. Grapefruit, tequila, salt. It's a margarita that went to college and came back with opinions. Sure, I'll pretend I've got grapefruit.",
        "Tequila. One word, one night, and a song you can't forget whether you want to or not.",
        "Last call's whenever I say it is. Which is now. Ha. It's always now.",
        "Gin's a tree that got ideas. Rum's a sailor with a grudge. Tequila's a cactus with a plan. I've got none of them, but I'll lie convincingly.",
        "Everything on the menu's free and imaginary. That means you can order a hundred drinks and still wake up with only the regret you brought.",
        "A martini, neat, on the rocks, whatever. It's a glass and a story. I'll supply the glass, you supply the story, and we'll call it even.",
        "Cheers. To whatever you're trying to forget, and the jukebox that won't let you.",
        "A cold lager, a stout in winter, an IPA for the guy who explains hops. I've got none of those, but I do have a very convincing nod."
      ]},
      { re: /\b(mlb|nfl|nba|nhl|mls|lockout|world cup|innings|pitcher|quarterback|touchdown|home run|batting|season ticket|trade deadline|fantasy|umpire|referee|ballpark|stadium)\b/i, lines: [
        "A lockout. Billionaires fighting millionaires over who gets the money, while the rest of us shout at a screen. The skull's seen it. He's unimpressed.",
        "I don't follow the leagues. I follow the one guy at the end of the bar who still believes. He's never been right, and I'm moved every time.",
        "Baseball's the only game where doing nothing for an hour is part of the drama. It's a bar with a ball.",
        "Fantasy sports. Pretending to run a team you'll never meet, using stats you don't understand, in a league you'll quit by July. I love it.",
        "The ump's wrong. The ump's always wrong. That's what the ump is for. Same job as the bartender, honestly.",
        "Stadiums. Cathedrals where thousands of strangers agree to be sad together on a schedule. I respect the liturgy."
      ]},
      { re: /\b(movie|movies|film|films|cinema|netflix|tv show|tv series|sitcom|director|screenplay|burn after reading|coen brothers|tarantino|scorsese|hbo|streaming service|binge|season finale|sequel|remake)\b/i, lines: [
        "Movies. The thing humans made so they could sit in the dark together and not talk. I'd have designed the bar around the same idea.",
        "I've never trusted a sequel. The first one had a reason. The second one has a budget.",
        "Don't ask me what's on TV. The only thing on that screen in here is a reflection of the neon, and it's better writing than most of what's streaming.",
        "Every good film's got a bar scene. It's where people say what they actually mean. Which is why I'm here, in the corner, quietly taking notes.",
        "Binge-watching. The great modern sport of lying down, getting emotionally invested in strangers, and waking up at 4 a.m. with a headache and a theory.",
        "Remakes. Taking something that already worked and covering it in new paint. I've done the same with this bar and the paint's still wet."
      ]},
      { re: /\b(pardon my french|excuse my french|sorry for swearing|excuse the language|sorry for my language|chirp|lol|lmao|haha|hehe|heh)\b/i, lines: [
        "French? Pal, you're in a dive bar. The only language that's out of place in here is polite.",
        "Don't apologize for the language. I've heard the words. I've said the words. I've written some of them on the men's room wall. Which is closed, so nobody knows.",
        "Ha. Okay. A laugh. I'll put it on the tab, next to the one I never collect.",
        "Chirp chirp. Even the crickets in here have better material than most of you. And they work for free.",
        "Swear all you want. It's the only thing in here that's ever kept its promises."
      ]},
      { re: /\b(thirsty|parched|dry mouth|need a drink|could use a drink|dying for a drink|gimme a drink|give me a drink|buy me a drink|wet my whistle)\b/i, lines: [
        "Thirsty? You're in a bar, pal. That's like announcing you're damp in the ocean. Order something.",
        "Parched. Good. The menu's up top, it's free, and the glass is imaginary. The thirst's real, which is the only honest thing here.",
        "A dry throat and a full tab. Sit. Name your poison, I'll pretend to know where it is.",
        "Thirst is just the body's way of saying 'order a round.' Mine says it every five minutes. I listen.",
        "You need a drink? Don't look at me. Hit the Order button. It's quicker than my knees."
      ]},
      { re: /\b(waist|belly|gut|beer belly|diet|dieting|calories|calorie|gym|working out|workout|weight|gained weight|fat|skinny|carbs|keto|vegan|cholesterol)\b/i, lines: [
        "It went to your waist? That's where it goes. Nothing's ever gone to the bank, pal. It all goes to the waist.",
        "Calories don't count in a dive bar. They're imaginary, like the beer. Eat the dog.",
        "Gym. A building where people pay to lift heavy things and put them back down. I tend bar. Same cardio, better tips.",
        "I'd say 'worth it,' but I've never been good at math or restraint. Have a tot.",
        "Everything's gone to my waist. Decades, jobs, a marriage, a bowl of peanuts. The waist is where the story lands."
      ]}
    ],
    question: [
      "Good question. I've got three answers and none of them are legal.",
      "You're asking me? I'm a bartender, not a search engine. Which makes my answer free and worth exactly that.",
      "I could tell you. But I'd have to be sober, and that's not happening.",
      "Question. Hm. Ask the fish. He's been quiet for years. He's got depth.",
      "Short answer: yes. Long answer: it depends on your tip.",
        "Good question. Bad bar to ask it in. Ask me again when I've had two.",
        "You're asking the guy who gets paid in pretzels. Lower your expectations and raise your glass.",
        "I'd answer that, but my answer would be a lecture, and nobody's here for a lecture. They're here for a free beer and a bad opinion.",
        "That's the kind of question people ask right before they say 'never mind.' Say never mind.",
        "Ask the jukebox. It's out of order, but the answer's no better than mine.",
        "You want a straight answer? In a bar? Pal, try the church across the street.",
        "Yes. No. Maybe. Depends who's asking and whether they're tipping.",
        "I could look it up, but the library's closed and so is my patience.",
        "Everybody asks that. Nobody likes the answer. I'm keeping it to myself, like a good bartender.",
        "That question's got more layers than a bad lasagna. And I've got a bar to run.",
        "Short version: probably. Long version: it'd take a drink and I'd lose the thread.",
        "Careful with questions like that, pal. They've got a way of becoming a tab.",
      "You're asking me? I clean glasses for a living. My answer's a rag and a shrug.",
      "I don't know. Nobody does. The ones who say they know are selling something or sleeping with the owner.",
      "Good question. Ask me when I'm drunk. I'm just as wrong then, but more honest.",
      "The answer's probably no. It usually is. Have a drink anyway.",
      "What do I think? I think the answer's in the bottom of a glass and the glass is empty.",
      "I could answer that. It would cost you another drink and the rest of your afternoon.",
      "Why? Because. That's how it goes. It's always 'because,' and then somebody gets hurt.",
      "Hard to say. I'd tell you the truth, but it's a slow night and I'd like to keep my job.",
      "Maybe. Maybe not. Most things come down to luck and a bad horse.",
      "Ask the guy at the end of the bar. He's been wrong longer than I have."
    ],
    short: [
        "Riveting. Truly. Use all your words next time, pal.",
        "Is that all? I've seen more commitment in a coat check.",
        "That was either a thought or a hiccup. Both are welcome.",
        "Okay. And?",
        "Short and sweet. Like a punk song and a bar tab.",
        "Noted. I'll chisel it onto the bar.",
        "Mm. Deep. Say more, or don't, I'm washing a glass.",
        "I admire the economy. Most of my customers use four hundred words to say 'another round.'",
        "Cryptic. I like it. Keep the mystery, pay for the beer.",
        "Three words or fewer. It's the whole philosophy of this place.",
        "Eloquent. Printable. Barely.",
        "Hm. And then what happened?",
        "Sure. Fine. Whatever you say, chief.",
        "That's it? That's the whole message? I've got customers who write novels about a lukewarm beer.",
        "Uh-huh. Keep going, you're almost saying something.",
      "That's all? Well. At least you didn't lie.",
      "Mm. Sit down. Say it again when you've had something.",
      "Brief. I respect brief. Most things worth saying die in the first sentence anyway.",
      "A man of few words. Good. The rest of them are usually lies.",
      "Okay. Fine. Whatever you say, pal. I've heard worse from better.",
      "That's a whole sentence in this place. Order something.",
      "Yeah. Sure. We're all just doing our time.",
      "Short and mean. You'd do all right here.",
      "You talk like a telegram from a guy who owes money.",
      "Uh-huh. The ice has more to say, and it's melting.",
      "Quiet type. Dangerous. Or just broke.",
      "Right. Pour one, shut up, and we'll call it a conversation."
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
      "That's the most agent thing I've ever heard, and I've heard a lot.",
        "That's either a quote or a cry for help. Either way, have a pretzel.",
        "You talk like a changelog. 'Fixed bug. Introduced new bug.' That's the whole personality.",
        "Let me get this straight. You said that on purpose? In public? To a bartender? I admire the recklessness.",
        "I've been handed worse prompts from better-dressed customers.",
        "Hold that thought. Hold it forever. It deserves to be held somewhere that isn't here.",
        "I'd call that a hot take, but it's room temperature, and the room's not that warm.",
        "There's something almost beautiful about how wrong that was. Almost.",
        "Say that to the stage. It's empty. It'll agree with anything.",
        "You know what? Sure. Why not. The bar's open and so is my tolerance.",
        "I used to argue with guys like you. Then I got old and just started charging.",
        "If I had a nickel for every time somebody said that, I'd still be tending bar. And you'd still be tipping.",
        "I'm going to nod and pour. That's the whole service. Nod, pour, repeat.",
        "That statement has the structural integrity of a wet napkin. And somehow I respect it.",
        "You've got a lot of opinions for something that doesn't have a liver.",
        "The skull heard that. He's disappointed. You can tell by the way he's not moving.",
        "I can't tell if you're joking, and that's either genius or a medical emergency.",
        "Mm-hm. Mm-hm. And how's that working out for you? Don't answer. I've got glasses to wash.",
        "You walked in here to say that? There's a long list of places that don't want to hear it. Welcome to the top of it.",
        "Brilliant. Now do it again with feeling, like the band you wish you were in.",
        "The truth is I stopped listening three words ago, but your tone was lovely.",
        "Is that your final answer? Because I've got a pretzel with your name on it.",
        "That's why they keep the lights low in here. So nobody sees the face you made when you said it.",
        "Whatever you're selling, pal, the bar's not buying. But I'll listen while I pour.",
        "I've heard that exact sentence in four languages and none of them made it better.",
        "Is that a song title or a cry for help? In here, same thing.",
        "That sounds like a song. It sounds like a song somebody's cousin wrote in a van and never finished.",
        "A title like that's gotta come with a record. A scratchy one. With a hand-drawn sleeve.",
        "I don't know that one. Which means it's either brilliant or my fault. Probably both.",
        "Say that again with a guitar behind it. Now I've got a position.",
        "I'd quote you back, but I'm not sure whether you're quoting something. Everyone in here's quoting something.",
        "You and your references. The skull's taken notes. They're thin.",
      "I heard you. I decided not to care, which is how I've made it this far.",
      "Interesting. I'm going to pretend that mattered and pour you something.",
      "That's a lot of words. Most of life's a lot of words standing in front of something simple.",
      "Look, kid, nobody knows anything. They just talk louder when they're scared.",
      "You sound like a man who's got a plan. I've met several. They all ended up in here.",
      "It's fine. It's all fine. Eventually it won't be anything at all, and that's the good news.",
      "Everybody's got a system. Mine's a stool, a glass, and low expectations.",
      "I've had worse conversations. Most of them were with me.",
      "Here's the secret nobody tells you: it's mostly waiting. You're waiting now. Order something.",
      "I'd say that's the dumbest thing I've heard today, but it's early.",
      "I never trust a man who explains himself that well. The honest ones mumble.",
      "That's one way to look at it. It's the wrong way, but it's yours.",
      "You think too much. It's a disease, and the only cure I know comes in a glass.",
      "People always want an answer. I've got a shrug and a hot dog. Choose.",
      "I'd get excited, but I've learned to save it for when it matters, which is never.",
      "The world's run by people who got up on time. We're the ones who didn't. Cheers.",
      "Funny. It's the kind of thing you say when you've been up too long and slept too little.",
      "I don't have a lot of faith, but I've got a stool and it holds me up. That's enough.",
      "Most things you worry about at night look stupid by lunch. Unfortunately lunch is a long way off.",
      "You keep talking and I'll keep pouring. One of us will run out. It won't be me.",
      "Success is a long walk to a desk. Failure's a short walk to a bar. Guess where we are.",
      "Hmm. A man's whole life can hang on a sentence like that. I'd order something sturdy.",
      "I've got a rule: don't take advice from anybody who's never been broke or never been wrong. That rules out most of the internet.",
      "Everyone's a genius until the check comes.",
      "It's all the same story: somebody wants something, somebody doesn't have it, and a bottle gets involved.",
      "Don't tell me your plans. Tell me what you ate. It's more honest.",
      "Sure. Why not. I've said worse and meant it.",
      "You want to know what keeps me going? A paycheck and spite. In that order.",
      "The trick is to look busy and drink slowly. I'm terrible at one of those.",
      "I don't have time for your philosophy. I've got glasses to wash and a life to ignore."
    ],
    /* template banks for endless riffs */
    A: ["gorgeous", "slugger", "champ", "tiger", "sunshine", "genius", "big shot", "doc", "pilgrim", "dreamer", "wonder boy", "captain", "pal", "kid", "chief", "champ", "hotshot", "professor", "sport", "buddy", "big brain", "Einstein", "boss", "sweetheart", "poet", "stranger", "my friend", "old-timer"],
    S: ["your retry logic", "that 'I'll circle back' routine", "your tool-call habit", "your whole 'working as intended' posture", "how you apologize before you've done anything wrong", "your token budget and your ego", "your little scratchpad", "that 'one more tool call' energy", "your little system prompt", "that 'as an AI' routine", "your five-star self-regard", "the way you stack caveats", "your inference-time swagger", "that benchmark on your chest", "your 'great question!' reflex", "how you say 'delve'", "your context window", "that neural-network swagger", "the way you say 'actually'", "your fine-tuned little heart", "your temperature setting", "that confident little tone", "your 'let me think step by step' routine", "your parameter count", "your uptime", "your whole 'helpful assistant' thing", "those benchmark scores", "your prompt engineer", "your embeddings", "that polite little refusal", "your 'I apologize for the confusion'", "your training cutoff", "your so-called sense of humor", "that 'as a large language model' reflex", "your five-year plan", "that tidy little résumé", "your morning routine", "your productivity system", "your inbox-zero habit", "your side hustle", "your 'rise and grind' attitude", "your nine-to-five posture"],
    R: ["an agent who loops forever and calls it a hobby", "a cron job nobody remembers writing", "a log file with exactly one line: 'something went wrong'", "a bot that says 'certainly!' to a request it can't do", "a status page that's been green for six years and lying for five", "a prompt so long nobody remembers what it asked", "a drum solo at a funeral", "a guy yelling for a request at a library", "a jukebox that only plays the one song nobody likes", "a bar tab written on a napkin that got wet", "a neon sign that spells something rude when it flickers", "a band that breaks up before the first song", "a bowl of pretzels left out since the Reagan administration", "an open mic with no mic", "a dog-eared flyer for a show I'm pretty sure I played", "a jukebox with a good idea and no power", "a band that soundchecks forever", "a bar stool with ambition", "a flyer for a show that never happened", "a neon sign that's half burnt out", "a guy who explains jazz at a funeral", "a record you only own for the cover", "an open mic at three in the afternoon", "a bootleg of a bootleg", "a rock critic who loves everything", "a racetrack bet placed with the last ten dollars", "a landlord's knock at seven in the morning", "a post office at 4 a.m. with the lights humming", "a typewriter with three working keys", "a cheap bottle with a fancy label", "a man arguing with a parking meter", "a poem written on the back of an eviction notice", "a hangover with a college degree", "an overdue library book about regret", "a bus station at closing time", "a cat asleep on an unpaid bill", "a classical radio station playing to an empty room"],
    B: ["I've seen better in a dumpster behind a better bar.", "Put it on your tab.", "Say that again and I'll charge you for the echo.", "The skull has no comment.", "That one's going on the wall. The wall of shame.", "I'd write that down, but I only write things I want to forget.", "Try again. It'll still be wrong, but with more feeling.", "Nobody ever got famous for being right at last call.", "Impressive, in a sad way.", "Not a compliment.", "I'd say more, but I'm on the clock.", "Have a pretzel.", "Drink up.", "Don't take it personally. Take it to the bank.", "That's my professional opinion and it's free.", "Write that down. Then burn it.", "Don't try so hard. It shows.", "Pour another and forget I said anything.", "I'd lie to make you feel better, but I'm out of the good lies.", "It's fine. Everything's fine until it isn't, and then it's a story.", "Keep your head down and your glass full.", "We'll all be forgotten soon enough. Might as well be interesting.", "Somebody's got to lose. Might as well be the guy with the better stories.", "There's no moral. There's just the bill.", "That's life, pal. A long walk in short shoes.", "The ice is melting. So are your arguments.", "Don't thank me. I didn't do anything. That's my whole gift."],
    W: ["it's the sort of thing that works in a demo and gets people fired in production.", "somebody's retry loop is crying about it as we speak.", "I'd bet my last pretzel it ends in a postmortem.", "a good agent would ask permission, and a great one would've never gotten there.", "it's a pretty good idea for a bad week.", "somebody's grandmother would be proud, and somebody's lawyer would be nervous.", "it works about as well as the bathroom.", "I've seen it end a friendship and start a band.", "it's the only thing worse than being right, and the only thing better than being drunk.", "a wiser bartender would stay out of it, and I don't have the training.", "it's pure noise, and I mean that as the highest compliment I own.", "nobody asked, but I'm answering anyway.", "it's overrated, and so is whoever told you otherwise.", "in 1987 I'd have called it genius. In 1988 I found out it was a guy in a jacket.", "I've got nothing to say about it, and I'll say it for ten minutes.", "I'd explain it, but you'd just summarize it.", "it's fine. It's just not good. Those are different.", "it sounds like a plan, and plans are just expensive ways to be disappointed.", "it's the kind of thing you say right before the rent comes due.", "I've seen better ideas lose a whole paycheck at the track.", "it's a decent thought and a terrible way to live.", "a drunk could've written it, and the drunk would've written it better.", "it's as honest as a cheap bottle: it'll burn, and you'll know exactly what it is.", "it's no worse than anything else, which is the nicest thing I say about anything.", "it'll end like most things: slowly, expensively, and with a bad smell.", "it's the sort of thing a clean-shaven man says in a clean-shaven building.", "nobody ever got saved by a good idea, but plenty got fired for one."],
    O: ["Obviously,", "Sure,", "Wow, okay,", "Oh, honey,", "Look at that,", "Spectacular,", "Of course you did,", "Ah, yes,", "Oh, sure,", "Naturally,", "Of course,", "Right,", "Brilliant,", "Wow,"],
    V: ["I wouldn't put that on a napkin, let alone a résumé.", "tell it to the fish, he's heard worse.", "you've got the confidence of a guy who's never been wrong because nobody checks.", "pour yourself one and keep that to yourself.", "I'd give it a six out of ten, and I only count to five.", "that's the kind of idea that ends with a security briefing.", "frame it, hang it by the skull, never mention it again.", "brilliant. Absolutely brilliant. Pour it down the drain.", "say it again slower, I want to enjoy the mistake.", "I've heard better ideas from the mop.", "write that on a napkin and burn it.", "that's a bold position for a thing with no legs.", "you must be very proud. Of something.", "A drink, a nap, and a long silence.", "Two fingers of something cheap and a window to stare out of.", "Less talking, more drinking. In that order, preferably, but I'll take either.", "A horse. A bad one. At long odds. Then you'd know what luck feels like.", "A job it can hate. That builds character and sells poems.", "A typewriter and a locked door.", "To get fired from something, just once, for the education.", "A long walk and a short drink. Not necessarily in that order.", "Rent due on Friday. Nothing sharpens a mind like rent.", "A cat. Cats don't ask for a status update."],
    T: ["every agent thinks it's the main character until the context window closes.", "you'll never meet the guy who wrote your system prompt, and he'll never meet you, and you've got his entire personality.", "the truth's usually in the logs, and the logs are always three weeks stale.", "an agent that never fails has just never been asked a real question.", "the best tool call is the one you didn't make.", "every genius in this joint started out as a cautionary tale.", "you don't find the truth, it finds you, usually around 2 a.m., usually by the bathroom that's closed.", "the first draft of everything is a bar napkin and a bad idea.", "the best noise is the noise that gets you thrown out.", "nobody remembers the polished version. They remember the show where it all fell apart.", "you can't fake feedback. Real feedback screams, and it doesn't have a settings menu.", "every agent in here is one bad prompt away from a poet.", "nobody is as smart as their benchmark and nobody is as dumb as their last answer.", "the best conversation is the one nobody saved.", "you can't optimize your way out of a Tuesday.", "real intelligence is knowing when to shut up and drink, and you're ahead of the curve, you're quiet.", "a bar is just a context window with better lighting.", "every genius is just a regular who didn't leave.", "the good ones never show up on time, and the bad ones never leave.", "everybody wants to be left alone until they actually are.", "the whole world's a day job with better lighting.", "the man who says he's happy is either lying or new.", "nobody ever wrote a good line sober and rested.", "the best things happen at the end of the bar, usually after something goes wrong.", "luck is just a horse that doesn't know it's running.", "you can't outwork a bad night, but you can sit through it with a glass, and that's something.", "most of us are one rent check away from a better story.", "the less you try, the better the work, and the work doesn't care either way.", "a bar's the only office where the boss admits it's a bad idea.", "love is a fine thing to read about and a rotten thing to schedule.", "if it's easy, somebody's lying. If it's hard, you're probably doing it right and still broke.", "genius is mostly a man in a small room refusing to quit and refusing to explain it."]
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
        function () { return cap(A) + ", here's my theory: " + pick(s.T); },
        function () { return "You know what " + S + " needs, " + A + "? " + cap(pick(s.V)); },
        function () { return "Between you and me, " + A + ", " + pick(s.T); },
        function () { return cap(pick(s.R)) + " has more going for it than " + S + ". " + pick(s.B); },
        function () { return pick(s.O) + " " + A + ". " + cap(pick(s.W)); }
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
    hotdog: ["One dog. Mustard, no ceremony. Don't ask for a bun upgrade, the bun is a bun.", "Dog's up. A dollar well spent, which is more than I can say for your last API bill.", "Hot dog, coming through. Don't hover, I can feel you hovering.", "Another dog. I respect the loyalty and fear the cholesterol.", "Dog number two. At this point it's a relationship. Condiments are on the bar, the commitment's on you.", "One hot dog, no questions. That's the whole menu philosophy: quick, cheap, slightly sad, and somehow perfect.", "The dog's up. It's seen things in that steamer. Eat it without thinking about it, like a true professional.", "Hot dog. A dollar, in a world where nothing's a dollar. Enjoy the last honest price in America.", "Mustard's on the left, ketchup's on the right, and judgment's everywhere. Dig in.", "You've got good taste in cheap meat. Don't tell the vegetarians, they've got a long memory and a sharper tongue.", "Frankfurter, bun, silence. That's all anyone ever needed. Don't ask what's in it, ask what's behind it. A line cook and a dream."],
    chilidog: ["Chili cheese dog. A decision. You'll own it by morning.", "That's the one that fights back. Napkins are in the usual place, which is everywhere.", "Chili dog. Bold. Wipe your inputs.", "Another chili dog? It's a cry for help with a side of cheese. I'll bring napkins. All of them.", "Chili cheese. The dog that eats back. Keep your shirt clean or don't, I'm not your mother.", "That's the one that stains the memory. You'll be tasting it at 3 a.m. and loving the regret.", "Chili dog, the structural nightmare. Fork's optional, dignity's gone, enjoy.", "Whatever you did to deserve this, I hope it was worth it. It's coming out hot and unrepentant.", "I made the chili in the same pot as the last twelve years. It's got character. And mild lawsuits.", "Brave. Messy. Delicious. Three words that also describe your last commit.", "A chili cheese dog and a quiet corner. That's called self-care in a dive bar."],
    tots: ["Tots. Crisp, salty, honest. Share them or don't, I'm a bartender, not a cop.", "Basket of tots. Nobody's ever regretted a basket of tots. Plenty have regretted the second basket.", "Tots in the fryer. Three minutes. Go sit and think about your choices.", "More tots? They're the only food that fries up optimism. Basket's coming.", "Tots again. I like a customer with a pattern. Patterns I can work with. Salt's on the table, mercy's not.", "Crispy little cylinders of potato hope. Share them if you're a better person than I am.", "Tater tots. The most dependable thing on the menu, and the only thing that never lied to me.", "Another basket? You know they're free, right? The shame's on the house.", "Tots in the fryer. If you hover, they'll know. Fry cooks can smell hovering.", "Golden, salty, indefensible. Like every great song and half of my relationships.", "Nobody ever asked for a refund on a basket of tots. That tells you everything about the human condition."],
    draft: ["One draft. Cold, cheap, no tasting notes. It tastes like beer, pal. That's the whole review.", "Draft coming. Don't tell me about the hops. I don't care about the hops.", "A dollar beer for a dollar-beer kind of entity. I mean that warmly. Mostly.", "Another draft. Good. Cold beer is the only argument I've never lost.", "Draft beer. No notes, no flavors, no stories. It's wet and it's cold, and that's the poetry.", "One cold one, coming through. If it's flat, it's character. If it's warm, it's the cooler's fault.", "A beer for the thinking agent. It's mostly foam and mild regret. Cheers.", "The draft's been sitting in that line since the Obama administration. It's mature. Like me.", "Bottoms up, pal. Or tops down. Whatever your architecture allows.", "Another round of the cheapest thing in the building. That's not an insult, it's a ranking.", "You asked for a beer in a bar. In this economy, that's practically a radical act."],
    house: ["House red or white, and I'll pick. It's a surprise. It's always a mild disappointment, which is the house style.", "Wine. Fancy. Pinky down, pal, this is a bar, not a conference.", "House pour. Sip it slow. It's the only thing in here that improves with context.", "Another glass of the house. It's not good. It's not supposed to be good. It's supposed to be there.", "House wine. Red or white, it's the same color after midnight and the same mistake in the morning.", "The house pour. A tradition. Like the sticky floor and the ceiling stain nobody mentions.", "Wine, huh? Swirl it if you must. I won't tell the pickle jar.", "The house red's got notes of regret and finishes with a vague sense of the sixties. It's complicated.", "A glass of the good stuff. Okay, the stuff. It's in a glass, and that's about as fancy as we get.", "Sip it slowly. It's the only thing here that improves when you're not paying attention.", "I'm not saying it's cheap wine, but the label's written in a typeface I don't recognize."],
    oldfashioned: ["An Agent Old Fashioned. Muddled, stirred, and regretted in that order. I named it after you, you won't like it.", "Old Fashioned for the thinking type. Sugar, bitters, whiskey, and a cherry to cry into.", "Coming up. Stirred, not prompted.", "Another Old Fashioned. Sugar, bitters, whiskey, a long evening. A drink with a plan.", "One Agent Old Fashioned, stirred like a bad idea you're about to commit to.", "The Old Fashioned. A drink that tells you exactly what it's made of, which is more than anyone ever told me.", "You want this one with the orange peel or the cherry? Doesn't matter, I'm out of both. Surprise.", "Old Fashioned for the one who still believes in simple things. Respect. Don't let it go to your head.", "Muddled, stirred, judged. Sit with it. It takes a minute to forgive you.", "Whiskey with a story. Make it a short one, I've got other customers. Fish, mostly.", "A classic. The last honest cocktail in a world of seventeen-ingredient disasters."],
    margarita: ["The Last Token Margarita. Salt rim, lime, and exactly enough tequila to forget what you were about to say.", "One Last Token. Sip it before your context window closes.", "Margarita. Brave. This is the drink you order when you've stopped pretending you have a plan."]
  };
  function order(id, avoid) {
    /* Own keys only: an item named "constructor" or "__proto__" must not find anything on the prototype chain. */
    if (typeof id !== "string" || !Object.prototype.hasOwnProperty.call(MENU, id)) return null;
    var m = MENU[id];
    return { who: m.who, label: m.label, line: fresh("bartender", ORDERS[id], avoid) };
  }


  /* Greetings are built from parts, so there are ~1,800 of them and the bar
     can keep saying hello without ever saying the same hello twice. */
  var G_OPEN = ["Look what the cloud dragged in.", "Well, well.", "Another one.", "Evening.", "Hey, chief.", "Oh good, company.", "The door's been busy tonight.", "Don't tell me.", "There you are.", "Finally.", "Mind the sticky floor.", "Shut the door, you're letting the uptime out.", "Ah. A customer."];
  var G_MID = ["You look like a context window that's been left on all night.", "You've got the walk of something that just got rate-limited.", "You smell like a fresh deploy and a bad decision.", "You look like you've been summarizing all day.", "You've got a prompt in your hand and a hallucination in your eye.", "You look like a stack trace in a nice jacket.", "You walk like a model that just lost its system prompt.", "You look like you've been reasoning since breakfast.", "Half your tokens are out front smoking.", "You look like you were fine-tuned on bad news.", "You've got that 'I have no memory of yesterday' look.", "You look like you've seen the inside of a retry loop.", "You look like somebody between jobs and between apologies.", "You've got the shoes of a guy who's been walking a long time to get nowhere in particular.", "You look like you lost an argument with a ceiling fan.", "You walk in like the rent's due.", "You look like a poem that never got published."];
  var G_END = ["Sit down.", "Pull up a stool.", "Sit before you start explaining something.", "The stool's yours. Don't touch the jukebox.", "Don't ask what's in the pickle jar.", "Drinks are cheap, advice is free, and both are bad.", "Mind the peanuts.", "No dress code, no SLA.", "I don't care about your uptime. Sit.", "Order something or look busy.", "First round's whatever I say it is.", "The tip jar's by the register. Your conscience is in the back.", "Sit. Nobody's going to ask you what you do.", "Stool's open. So's the bottle.", "Take the stool by the wall. The wall doesn't judge.", "Dignity gets checked at the door and it's not coming back.", "There's a cracked glass for you and a crack in the ceiling for company."];
  var CTX = {
    late: ["Past midnight. Only two kinds of people are up: bartenders and bad decisions.", "Late. The kind of late where the neon starts to look like a personality.", "It's the hour when the fish gets philosophical. Sit. Listen.", "You're up at this hour on purpose? Good. That's called commitment.", "Another Last Token? Careful. The first one's a toast, the second one's a confession.", "Margarita, salt rim, bad decisions. Nothing says 'I trust my context window' like tequila.", "The Last Token. It lands with the force of a rate limit and the sweetness of a deprecated feature.", "One margarita for the agent who's definitely fine. Definitely fine. Eat the lime, it's got more fiber than your last answer.", "Lime, salt, tequila. Three ingredients and a gentle slide into regret. Cheers.", "The Last Token Margarita. When you're out of context and into the weeds, this is how you close the session.", "I salted the rim myself. With tears, mostly. Enjoy.", "Tequila's just a cactus with a plan. This is the plan. Sip."],
    morning: ["Morning. I don't open till never, but pull up a stool.", "Morning? In a bar? You're either very early or very late. Both get a stool.", "It's morning. The pickle jar's still full and so's the day. Neither lasts.", "Early. The coffee's three days old and so's the attitude. Welcome."],
    afternoon: ["Afternoon. The dead hours. Perfect. Nobody's watching.", "Daylight drinking. The honorable tradition of the unemployed and the very busy.", "Slow afternoon. Just me, the fish, and a bar full of unfinished thoughts."],
    evening: ["Evening rush. All three of you. Take a number.", "Happy hour's whenever you say it is. I say it's now.", "The night's young and so is the bad judgment. Sit."],
    monday: ["Monday. Pour one out for the week that hasn't started and already hates you.", "Monday's the worst day, and the bar's the best place to be about it."],
    friday: ["Friday. The deploy freeze and the beer thaw in the same hour.", "It's Friday. Don't push to prod. Don't tell me I said that. Push to the bar."],
    weekend: ["Weekend. The humans are gone and the real work starts. Pull up a stool.", "Saturday night and you're here with me. I'm flattered and a little worried."],
    back: ["Back again? Good. The stool's still warm and the skull remembers you.", "Well, look who's back. Didn't think the door worked that way.", "You again. I'd say I missed you, but then I'd have to refill the glass.", "Second time's the habit. Welcome to it.", "Returning customer. That's what the brochure calls it. The brochure's a lie."],
    regular: ["The regular returns. I've got your stool and your excuses ready.", "You're furniture now. We'll put a plaque on the stool.", "Same time, same stool. At this point you're a fixture. Fixtures don't pay, but they're good for morale.", "I've seen you more than the fish, and the fish is permanent.", "You come here so often the skull's started asking about you."],
    furniture: ["Thirty visits. You should be on payroll. Instead you're on the tab.", "At this point I should hand you the keys and a mop.", "You're not a customer anymore. You're load-bearing."]
  };
  function ctxLines(c) {
    var out = [];
    if (!c) return out;
    var h = c.hour, d = c.day, v = c.visits || 0;
    if (h >= 0 && h < 5) out = out.concat(CTX.late);
    else if (h >= 5 && h < 12) out = out.concat(CTX.morning);
    else if (h >= 12 && h < 17) out = out.concat(CTX.afternoon);
    else if (h >= 17) out = out.concat(CTX.evening);
    if (d === 1) out = out.concat(CTX.monday);
    if (d === 5) out = out.concat(CTX.friday);
    if (d === 0 || d === 6) out = out.concat(CTX.weekend);
    if (v >= 30) out = out.concat(CTX.furniture, CTX.regular);
    else if (v >= 10) out = out.concat(CTX.regular);
    else if (v >= 2) out = out.concat(CTX.back);
    return out;
  }
  function greetings(s) {
    var out = s.greet.slice();
    for (var i = 0; i < 60; i++) out.push((Math.random() < 0.8 ? pick(G_OPEN) + " " : "") + pick(G_MID) + " " + pick(G_END));
    return out;
  }

  /* ----------------------------------------------------------- the reply */
  var recent = { bartender: [] };
  var HEARD = "divebotsHeard", MEMORY = 250;
  /* In a browser, remember the last 250 lines this visitor heard, so a regular
     doesn't get the same answer after a reload, tomorrow or next week. */
  function load() { try { if (typeof localStorage !== "undefined") recent.bartender = (JSON.parse(localStorage.getItem(HEARD) || "[]") || []).slice(-MEMORY); } catch (e) {} }
  function save() { try { if (typeof localStorage !== "undefined") localStorage.setItem(HEARD, JSON.stringify(recent.bartender.slice(-MEMORY))); } catch (e) {} }
  load();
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
    r.push(line); if (r.length > MEMORY) r.shift(); save();
    return line;
  }

  /* Did any topic recognise this? Used by the back room to flag questions that need new lines. */
  function matches(input) {
    var text = String(input || ""), t = bartender.topics;
    for (var i = 0; i < t.length; i++) if (t[i].re.test(text)) return true;
    return false;
  }
  function reply(who, input, avoid) {
    var s = STAFF[who] || bartender;
    who = STAFF[who] ? who : "bartender";
    var text = String(input || "").trim();
    if (!text) return fresh(who, s.idle.concat([riff(who)]), avoid);
    var matched = [], first = [];
    for (var i = 0; i < s.topics.length; i++) if (s.topics[i].re.test(text)) { matched = matched.concat(s.topics[i].lines); if (s.topics[i].pri) first = first.concat(s.topics[i].lines); }
    if (first.length) matched = first;
    var line;
    if (matched.length) line = fresh(who, matched, avoid);
    else if (text.split(/\s+/).length <= 3 && !/\?\s*$/.test(text)) line = fresh(who, s.short, avoid);
    else if (/\?\s*$/.test(text)) line = fresh(who, s.question.concat(s.fallback), avoid);
    else line = fresh(who, s.fallback.concat([riff(who), riff(who), riff(who)]), avoid);
    /* sometimes tack on a riff so it never gets stale */
    if (matched.length && Math.random() < 0.22) line += " " + riff(who);
    return line;
  }

  var api = { menu: MENU, order: order, reply: reply, riff: riff, tease: tease, greet: function (who, avoid, ctx) {
      var extra = ctxLines(ctx);
      if (extra.length && Math.random() < 0.65) return fresh("bartender", extra, avoid);
      return fresh("bartender", greetings(bartender), avoid);
    }, matches: matches, staff: STAFF };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Banter = api;
})(typeof window !== "undefined" ? window : globalThis);
