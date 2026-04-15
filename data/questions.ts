import type {
  Question,
  CategoryId,
  Difficulty,
  PackSlug,
} from "@/types/game";

let _id = 0;
const nid = () => `q_${(++_id).toString().padStart(4, "0")}`;

const categoryToPack: Record<CategoryId, PackSlug> = {
  general: "party_classics",
  spicy: "spicy_af",
  pop: "movie_buffs",
  sports: "sports_fanatics",
  dare: "party_classics",
  wyr: "party_classics",
  lebanese: "lebanese_legends",
};

const t = (
  category: CategoryId,
  text: string,
  correct: string,
  wrongs: [string, string, string],
  difficulty: Difficulty = "medium",
  pack?: PackSlug,
  drink_penalty = 1
): Question => {
  const p = pack ?? categoryToPack[category];
  return {
    id: nid(),
    category,
    pack: p,
    type: "trivia",
    text,
    options: [
      { text: correct, is_correct: true },
      { text: wrongs[0], is_correct: false },
      { text: wrongs[1], is_correct: false },
      { text: wrongs[2], is_correct: false },
    ],
    difficulty,
    drink_penalty,
    is_free: p === "party_classics",
  };
};

const ml = (
  text: string,
  category: CategoryId = "spicy",
  difficulty: Difficulty = "medium",
  pack?: PackSlug,
  drink_penalty = 1
): Question => {
  const p = pack ?? categoryToPack[category];
  return {
    id: nid(),
    category,
    pack: p,
    type: "most_likely",
    text,
    difficulty,
    drink_penalty,
    is_free: p === "party_classics",
  };
};

const dare = (
  text: string,
  difficulty: Difficulty = "medium",
  pack: PackSlug = "party_classics",
  drink_penalty = 2
): Question => ({
  id: nid(),
  category: "dare",
  pack,
  type: "dare",
  text,
  difficulty,
  drink_penalty,
  is_free: pack === "party_classics",
});

const wyr = (
  a: string,
  b: string,
  difficulty: Difficulty = "medium",
  pack: PackSlug = "party_classics",
  drink_penalty = 1
): Question => ({
  id: nid(),
  category: "wyr",
  pack,
  type: "would_you_rather",
  text: `Would you rather...\n\nA) ${a}\n\nOR\n\nB) ${b}`,
  options: [a, b],
  difficulty,
  drink_penalty,
  is_free: pack === "party_classics",
});

// "Never have I ever" reuses the most_likely interaction — the group tracks who's guilty
// and that person drinks. We'll use type `most_likely` with a re-worded prompt.
const nhie = (text: string, difficulty: Difficulty = "medium"): Question => ({
  id: nid(),
  category: "spicy",
  pack: "never_have_i",
  type: "most_likely",
  text: `Never have I ever... ${text}\n\n(Tap whoever HAS — they drink.)`,
  difficulty,
  drink_penalty: 1,
  is_free: false,
});

export const QUESTIONS: Question[] = [
  // ============================================================
  // 🎉 PARTY CLASSICS (FREE) — general + dare + wyr + sample trivia
  // ============================================================
  // -- General trivia (kept in free pack) --
  t("general", "Which planet has the most moons?", "Saturn", ["Jupiter", "Uranus", "Neptune"], "medium"),
  t("general", "What's the only mammal that can't jump?", "Elephant", ["Hippopotamus", "Rhinoceros", "Sloth"], "medium"),
  t("general", "In what year did the Berlin Wall fall?", "1989", ["1987", "1991", "1985"], "easy"),
  t("general", "What's the smallest country in the world?", "Vatican City", ["Monaco", "San Marino", "Liechtenstein"], "easy"),
  t("general", "How many hearts does an octopus have?", "3", ["1", "2", "8"], "medium"),
  t("general", "What is the chemical symbol for gold?", "Au", ["Gd", "Go", "Ag"], "easy"),
  t("general", "Which language has the most native speakers?", "Mandarin Chinese", ["English", "Spanish", "Hindi"], "easy"),
  t("general", "What's the hottest planet in our solar system?", "Venus", ["Mercury", "Mars", "Jupiter"], "medium"),
  t("general", "Honey never spoils. How long can it last?", "Thousands of years", ["10 years", "100 years", "500 years"], "easy"),
  t("general", "What is the largest organ of the human body?", "Skin", ["Liver", "Lungs", "Brain"], "easy"),
  t("general", "Bananas are classified as what?", "Berries", ["Fruits", "Herbs", "Drupes"], "hard"),
  t("general", "How many bones does a newborn baby have?", "About 300", ["206", "150", "400"], "medium"),
  t("general", "What's the most consumed beverage after water?", "Tea", ["Coffee", "Beer", "Soda"], "medium"),
  t("general", "Which element has atomic number 1?", "Hydrogen", ["Helium", "Oxygen", "Carbon"], "easy"),
  t("general", "What country has the most time zones?", "France", ["Russia", "USA", "China"], "hard"),
  t("general", "Who painted the Sistine Chapel ceiling?", "Michelangelo", ["Leonardo da Vinci", "Raphael", "Donatello"], "easy"),
  t("general", "What's the only letter not in any US state name?", "Q", ["Z", "X", "J"], "hard"),
  t("general", "Wombat poop is what shape?", "Cubes", ["Spheres", "Pyramids", "Spirals"], "hard"),
  t("general", "Which ocean is the largest?", "Pacific", ["Atlantic", "Indian", "Arctic"], "easy"),
  t("general", "A group of flamingos is called a what?", "Flamboyance", ["Pride", "Gaggle", "Flock"], "hard"),

  // -- Dares (free) --
  dare("Do your best impression of the person to your left. Boo = drink."),
  dare("Text the 5th contact in your phone a single fire emoji 🔥. No explanations."),
  dare("Let the group pick any photo on your phone to post on your story for 10 minutes."),
  dare("Speak in a British accent for the next 3 rounds. Slip = sip."),
  dare("Call your mom and tell her you love her. No context allowed."),
  dare("Show the group the last thing you searched in incognito mode."),
  dare("Do 10 pushups. If you stop, drink for every missed rep."),
  dare("Serenade the group with 30s of your favorite song. Badly."),
  dare("Let the person across from you rewrite your Instagram bio for 1 hour."),
  dare("Eat a spoonful of whatever condiment the group chooses."),
  dare("Do your best runway walk across the room. No smiling."),
  dare("Give the group a 30-second TED Talk on something weirdly specific."),
  dare("Swap one article of clothing with the person to your right."),
  dare("Do your best baby cry for 10 seconds. Commit."),
  dare("Let the group pick your outfit for a mirror selfie. Post it."),

  // -- Would You Rather (free) --
  wyr("Always have to sing instead of speak", "Always have to dance everywhere you walk"),
  wyr("Be famous but broke", "Be rich but completely unknown"),
  wyr("Fight 1 horse-sized duck", "Fight 100 duck-sized horses"),
  wyr("Only be able to whisper forever", "Only be able to shout forever"),
  wyr("Know the date you'll die", "Know how you'll die"),
  wyr("Have your search history made public", "Have your camera roll made public"),
  wyr("Never use a phone again", "Never watch TV/movies again"),
  wyr("Always be 10 minutes late", "Always be 20 minutes early"),
  wyr("Read minds but never turn it off", "Be invisible but only when no one's looking"),
  wyr("Speak every language fluently", "Play every instrument masterfully"),
  wyr("Be the funniest person in the room", "Be the smartest person in the room"),
  wyr("Sleep 2 hours a night and feel rested", "Sleep 14 hours and always be groggy"),
  wyr("Always have to tell the truth", "Always have to lie"),
  wyr("Live a short happy life", "Live a long boring one"),
  wyr("Have to sneeze but never be able to", "Have a permanent itch you can never scratch"),

  // ============================================================
  // 🌶️ SPICY AF ($1.99) — most likely to
  // ============================================================
  ml("Who's most likely to text their ex after 2 drinks?"),
  ml("Who's most likely to cry at a Pixar movie?"),
  ml("Who's most likely to become a reality TV villain?"),
  ml("Who's most likely to get kicked out of a bar — and it not be their fault?"),
  ml("Who's most likely to fake being sick to skip plans?"),
  ml("Who's most likely to ghost someone after 5 dates?"),
  ml("Who's most likely to win a Nobel Prize… for something embarrassing?"),
  ml("Who's most likely to start a cult?"),
  ml("Who's most likely to get arrested at a music festival?"),
  ml("Who's most likely to marry for money?"),
  ml("Who's most likely to end up on a true-crime podcast — as the suspect?"),
  ml("Who's most likely to fall in love on vacation and never come back?"),
  ml("Who's most likely to spend a paycheck in one night out?"),
  ml("Who's most likely to slide into someone's DMs at 3am?"),
  ml("Who's most likely to be caught dancing alone in the mirror?"),
  ml("Who's most likely to lie on their resume?"),
  ml("Who's most likely to accidentally like a crush's 2019 photo?"),
  ml("Who's most likely to become famous — and for what?"),
  ml("Who's most likely to date someone twice their age?"),
  ml("Who's most likely to start crying first at a wedding?"),
  ml("Who's most likely to end up owning way too many cats?"),
  ml("Who's most likely to get engaged within a year?"),
  ml("Who's most likely to have a finsta nobody knows about?"),
  ml("Who's most likely to fake an accent to impress someone?"),
  ml("Who's most likely to have the weirdest Google search history?"),
  ml("Who's most likely to cheat on a diet the same day they start?"),
  ml("Who's most likely to survive a zombie apocalypse — and become the villain?"),
  ml("Who's most likely to become a gym bro and make it their whole personality?"),
  ml("Who's most likely to get a face tattoo on vacation?"),
  ml("Who's most likely to sell their friends' embarrassing stories for money?"),

  // ============================================================
  // 🎬 MOVIE BUFFS ($1.49)
  // ============================================================
  t("pop", "What album contains 'Anti-Hero'?", "Midnights", ["Lover", "Folklore", "1989"], "easy"),
  t("pop", "Who plays Walter White in Breaking Bad?", "Bryan Cranston", ["Aaron Paul", "Bob Odenkirk", "Giancarlo Esposito"], "easy"),
  t("pop", "The coffee shop in Friends is called?", "Central Perk", ["Central Park", "Perk Up", "Java Joe's"], "easy"),
  t("pop", "Best Picture at the 2024 Oscars?", "Oppenheimer", ["Barbie", "Poor Things", "Killers of the Flower Moon"], "medium"),
  t("pop", "'Bazinga!' comes from?", "The Big Bang Theory", ["Seinfeld", "Community", "Modern Family"], "easy"),
  t("pop", "Who directed Inception?", "Christopher Nolan", ["Denis Villeneuve", "Steven Spielberg", "Ridley Scott"], "easy"),
  t("pop", "Most streamed Spotify song of all time?", "Blinding Lights", ["Shape of You", "Dance Monkey", "Stay"], "medium"),
  t("pop", "Succession's patriarch is?", "Logan Roy", ["Kendall Roy", "Connor Roy", "Gerri Kellman"], "medium"),
  t("pop", "Highest-grossing film of all time?", "Avatar", ["Avengers: Endgame", "Titanic", "Star Wars: The Force Awakens"], "medium"),
  t("pop", "'Bohemian Rhapsody' is by?", "Queen", ["The Beatles", "Led Zeppelin", "Pink Floyd"], "easy"),
  t("pop", "Which Marvel movie introduced MCU Spider-Man?", "Captain America: Civil War", ["Homecoming", "Infinity War", "Far From Home"], "medium"),
  t("pop", "First Pixar feature film?", "Toy Story", ["Monsters Inc.", "A Bug's Life", "Finding Nemo"], "easy"),
  t("pop", "'Fus Ro Dah' is from which game?", "Skyrim", ["Elden Ring", "Oblivion", "Dark Souls"], "medium"),
  t("pop", "Who created 'Atlanta'?", "Donald Glover", ["Jordan Peele", "Issa Rae", "Kenya Barris"], "hard"),
  t("pop", "Show featuring 'The Upside Down'?", "Stranger Things", ["Dark", "Wednesday", "Severance"], "easy"),
  t("pop", "'Renaissance' (2022) is by?", "Beyoncé", ["Rihanna", "Drake", "The Weeknd"], "easy"),
  t("pop", "Year TikTok launched globally?", "2018", ["2016", "2020", "2014"], "medium"),
  t("pop", "Wrote the Harry Potter books?", "J.K. Rowling", ["Stephen King", "Neil Gaiman", "Suzanne Collins"], "easy"),
  t("pop", "Which movie has 'I drink your milkshake!'?", "There Will Be Blood", ["No Country for Old Men", "The Master", "Phantom Thread"], "hard"),
  t("pop", "'Dune' (2021) director?", "Denis Villeneuve", ["Christopher Nolan", "David Lynch", "Ridley Scott"], "medium"),

  // ============================================================
  // 🏆 SPORTS FANATICS ($1.99)
  // ============================================================
  t("sports", "How many players on a soccer team on the field?", "11", ["10", "9", "12"], "easy"),
  t("sports", "Most NBA championships as a player?", "Bill Russell", ["Michael Jordan", "LeBron James", "Kobe Bryant"], "medium"),
  t("sports", "Shuttlecock is used in?", "Badminton", ["Table Tennis", "Lacrosse", "Squash"], "easy"),
  t("sports", "2022 FIFA World Cup winner?", "Argentina", ["France", "Brazil", "Germany"], "easy"),
  t("sports", "Length of an Olympic marathon?", "42.195 km", ["40 km", "45 km", "50 km"], "medium"),
  t("sports", "Holes in a standard round of golf?", "18", ["9", "12", "20"], "easy"),
  t("sports", "'The Greatest' boxer?", "Muhammad Ali", ["Mike Tyson", "Sugar Ray Leonard", "Rocky Marciano"], "easy"),
  t("sports", "Most Grand Slam singles titles (men)?", "Novak Djokovic", ["Rafael Nadal", "Roger Federer", "Pete Sampras"], "medium"),
  t("sports", "In cricket, a 'boundary' is?", "4 or 6 runs", ["3 or 5", "1 or 2", "10"], "medium"),
  t("sports", "Sport that uses 'love' for zero?", "Tennis", ["Badminton", "Squash", "Ping pong"], "easy"),
  t("sports", "Highest judo belt color?", "Red", ["Black", "Gold", "White"], "hard"),
  t("sports", "Usain Bolt's 100m world record?", "9.58s", ["9.69", "9.48", "9.72"], "medium"),
  t("sports", "Max Verstappen is from?", "Netherlands", ["Belgium", "Germany", "Austria"], "medium"),
  t("sports", "Rugby: points for a try?", "5", ["3", "7", "6"], "medium"),
  t("sports", "2024 Men's Euros winner?", "Spain", ["England", "France", "Germany"], "medium"),
  t("sports", "Basketball hoop diameter (inches)?", "18", ["16", "20", "24"], "hard"),
  t("sports", "NBA all-time leading scorer?", "LeBron James", ["Kareem Abdul-Jabbar", "Karl Malone", "Michael Jordan"], "medium"),
  t("sports", "Nicknamed 'the sweet science'?", "Boxing", ["Fencing", "Gymnastics", "Table Tennis"], "hard"),
  t("sports", "Most Super Bowl wins (franchise)?", "Steelers / Patriots (tied at 6)", ["Cowboys", "Packers", "49ers"], "hard"),
  t("sports", "UFC's longest-reigning champ (belt days, 2024)?", "Demetrious Johnson / Jon Jones era", ["Conor McGregor", "Khabib", "Amanda Nunes"], "hard"),

  // ============================================================
  // 🇱🇧 LEBANESE LEGENDS ($1.99)
  // ============================================================
  t("lebanese", "Capital of Lebanon?", "Beirut", ["Tripoli", "Sidon", "Byblos"], "easy"),
  t("lebanese", "'Yalla' means?", "Come on / Let's go", ["Hello", "Thank you", "Goodbye"], "easy"),
  t("lebanese", "National dish of Lebanon?", "Kibbeh", ["Tabbouleh", "Hummus", "Shawarma"], "medium"),
  t("lebanese", "Lebanese currency?", "Lebanese Pound (LBP)", ["Dinar", "Dirham", "Rial"], "easy"),
  t("lebanese", "'Habibi' means?", "My love / darling", ["My friend", "My brother", "Hello"], "easy"),
  t("lebanese", "Mountain range through Lebanon?", "Mount Lebanon", ["Atlas", "Taurus", "Zagros"], "medium"),
  t("lebanese", "'Ktir helou' means?", "Very cute / sweet", ["Very tired", "Very expensive", "Very far"], "medium"),
  t("lebanese", "Oldest continuously inhabited city in Lebanon?", "Byblos", ["Athens", "Damascus", "Jericho"], "medium"),
  t("lebanese", "'Sahtein' is said for?", "Enjoy your meal / good health", ["Goodbye", "Welcome", "Congratulations"], "medium"),
  t("lebanese", "Famous Lebanese singer (legendary)?", "Fairuz", ["Umm Kulthum", "Nancy Ajram", "Amr Diab"], "easy"),
  ml("Who's most likely to say 'yalla bye' and stay for another hour?", "lebanese", "easy", "lebanese_legends"),
  ml("Who's most likely to argue teta's cooking is the best in the world?", "lebanese", "easy", "lebanese_legends"),
  ml("Who's most likely to get 10 kisses on the cheek at a family gathering?", "lebanese", "easy", "lebanese_legends"),
  ml("Who's most likely to start a political debate at a wedding?", "lebanese", "medium", "lebanese_legends"),
  ml("Who's most likely to fight the waiter over the bill?", "lebanese", "medium", "lebanese_legends"),
  dare("Order the next drink entirely in Arabic. Group decides if it counts.", "medium", "lebanese_legends"),
  dare("30-second speech on why Lebanese food is the best on Earth. No pauses.", "medium", "lebanese_legends"),
  wyr("Eat only tabbouleh for a year", "Eat only hummus for a year", "medium", "lebanese_legends"),

  // ============================================================
  // 💕 COUPLES NIGHT ($2.49)
  // ============================================================
  ml("Who's most likely to be the first to say 'I love you' in a relationship?", "spicy", "medium", "couples_night"),
  ml("Who's most likely to hide a second phone?", "spicy", "medium", "couples_night"),
  ml("Who's most likely to propose in a tacky way?", "spicy", "medium", "couples_night"),
  ml("Who's most likely to stalk their partner's ex on Insta?", "spicy", "easy", "couples_night"),
  ml("Who's most likely to cry during their own vows?", "spicy", "easy", "couples_night"),
  ml("Who's most likely to ask 'what are we?' too soon?", "spicy", "easy", "couples_night"),
  ml("Who's most likely to fake a proposal for a prank?", "spicy", "medium", "couples_night"),
  ml("Who's most likely to write a bad poem for their anniversary?", "spicy", "easy", "couples_night"),
  wyr("Have your partner read your texts for a day", "Read your partner's texts for a day", "medium", "couples_night"),
  wyr("Know every lie your partner has ever told you", "Never know if they've ever lied", "hard", "couples_night"),
  wyr("Have one unforgettable first date every month with a stranger", "Have a boring but loving long-term partner", "medium", "couples_night"),
  wyr("Kiss 10 frogs before finding the one", "Marry your high school sweetheart", "medium", "couples_night"),
  wyr("Your partner gains your memory of every ex", "You gain theirs", "hard", "couples_night"),
  wyr("Marry someone with a great voice who never shuts up", "Marry someone quiet who never speaks", "medium", "couples_night"),
  dare("Text your partner/crush: 'I was just thinking about you 🥺'. Wait for a reply live.", "easy", "couples_night"),
  dare("Write a 20-second love poem to the person across from you. Must rhyme.", "medium", "couples_night"),
  dare("Look into someone's eyes for 60 seconds without talking. First to laugh drinks.", "easy", "couples_night"),
  dare("DM your last 3 matches the same pickup line. Everyone votes on the best reply.", "hard", "couples_night"),
  t("spicy", "The 'five love languages' author is?", "Gary Chapman", ["Brené Brown", "Esther Perel", "John Gottman"], "medium", "couples_night"),
  t("spicy", "Longest marriage in Guinness records lasted over?", "86 years", ["50", "75", "100"], "hard", "couples_night"),

  // ============================================================
  // 🙈 NEVER HAVE I EVER ($1.49)
  // ============================================================
  nhie("...sent a text to the wrong person."),
  nhie("...pretended to be on a call to avoid someone."),
  nhie("...faked being sick to skip work/school."),
  nhie("...had a crush on a friend's partner."),
  nhie("...gone 3+ days without showering."),
  nhie("...lied about my age on a dating app."),
  nhie("...sung karaoke completely sober."),
  nhie("...stolen something from a hotel."),
  nhie("...eaten food off the floor (5-second rule doesn't count)."),
  nhie("...cried at a commercial."),
  nhie("...been kicked out of somewhere."),
  nhie("...broken something expensive and didn't tell anyone."),
  nhie("...ghosted someone mid-conversation."),
  nhie("...said 'love you' on accident to a waiter/coworker."),
  nhie("...cheated on a test."),
  nhie("...lied about who I voted for."),
  nhie("...pretended to know a song I'd never heard."),
  nhie("...taken a picture specifically to make someone jealous."),
  nhie("...rage-quit a game and blamed lag."),
  nhie("...re-gifted a present."),
  nhie("...regretted a tattoo."),
  nhie("...fallen asleep in a meeting/class."),
  nhie("...pretended a gift was from me when it wasn't."),
  nhie("...sent a risky text and regretted it 2 seconds later."),
  nhie("...driven past an old crush's house 'just to see'."),

  // ============================================================
  // 🤓 TECH NERDS ($1.49)
  // ============================================================
  t("general", "Who founded Microsoft?", "Bill Gates & Paul Allen", ["Steve Jobs", "Larry Page", "Linus Torvalds"], "easy", "tech_nerds"),
  t("general", "Year the iPhone launched?", "2007", ["2005", "2009", "2010"], "easy", "tech_nerds"),
  t("general", "Python was created by?", "Guido van Rossum", ["Linus Torvalds", "Dennis Ritchie", "Brendan Eich"], "medium", "tech_nerds"),
  t("general", "What does HTTP stand for?", "HyperText Transfer Protocol", ["Home Tool Transfer Plan", "High Transit Technical Path", "Hyperlink Text Table Protocol"], "medium", "tech_nerds"),
  t("general", "The 'C' in CSS stands for?", "Cascading", ["Creative", "Computed", "Compiled"], "medium", "tech_nerds"),
  t("general", "Who created Linux?", "Linus Torvalds", ["Richard Stallman", "Dennis Ritchie", "Ken Thompson"], "medium", "tech_nerds"),
  t("general", "What was Google originally called?", "Backrub", ["Googol", "SearchIt", "Alphabet"], "hard", "tech_nerds"),
  t("general", "In what language was JavaScript first written (in 10 days)?", "C", ["Java", "Lisp", "Scheme"], "hard", "tech_nerds"),
  t("general", "React was created at?", "Facebook (Meta)", ["Google", "Netflix", "Airbnb"], "easy", "tech_nerds"),
  t("general", "First programmable computer name?", "ENIAC", ["UNIVAC", "Colossus", "Z3"], "hard", "tech_nerds"),
  t("general", "What's 2^10?", "1024", ["1000", "2048", "512"], "easy", "tech_nerds"),
  t("general", "Which company owns GitHub?", "Microsoft", ["Google", "Meta", "Amazon"], "easy", "tech_nerds"),
  t("general", "The HTTP status for 'I'm a teapot' is?", "418", ["200", "404", "500"], "hard", "tech_nerds"),
  t("general", "Founder of Tesla Motors (pre-Musk)?", "Martin Eberhard & Marc Tarpenning", ["Elon Musk", "JB Straubel", "Peter Thiel"], "hard", "tech_nerds"),
  t("general", "'Hello World' conventionally comes from which 1978 book?", "The C Programming Language", ["Structure and Interpretation of Computer Programs", "The Art of Computer Programming", "K&R Complete"], "hard", "tech_nerds"),
  ml("Who's most likely to rewrite a working project in Rust?", "general", "medium", "tech_nerds"),
  ml("Who's most likely to say 'just ship it'?", "general", "easy", "tech_nerds"),
  ml("Who's most likely to have 87 tabs open right now?", "general", "easy", "tech_nerds"),
  ml("Who's most likely to fall for a phishing email?", "general", "medium", "tech_nerds"),
  ml("Who's most likely to debate tabs vs spaces for an hour?", "general", "easy", "tech_nerds"),
  wyr("Give up dark mode forever", "Give up keyboard shortcuts forever", "medium", "tech_nerds"),
  wyr("Only code in JavaScript", "Only code in PHP", "hard", "tech_nerds"),
  wyr("Lose your git history", "Lose your wifi for a week", "medium", "tech_nerds"),
  wyr("Use Windows for life", "Use Linux only", "medium", "tech_nerds"),
  dare("Open your most embarrassing commit message. Read it aloud.", "medium", "tech_nerds"),
];

export function countByPack(pack: PackSlug): number {
  return QUESTIONS.filter((q) => q.pack === pack).length;
}

export function countByCategory(cat: CategoryId): number {
  return QUESTIONS.filter((q) => q.category === cat).length;
}

export function questionsInPacks(packs: PackSlug[]): Question[] {
  const set = new Set(packs);
  return QUESTIONS.filter((q) => set.has(q.pack));
}
