import type { Question, CategoryId, Difficulty, QuestionType } from "@/types/game";

let _id = 0;
const nid = () => `q_${(++_id).toString().padStart(4, "0")}`;

const t = (
  category: CategoryId,
  text: string,
  correct: string,
  wrongs: [string, string, string],
  difficulty: Difficulty = "medium",
  is_free = true,
  drink_penalty = 1
): Question => ({
  id: nid(),
  category,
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
  is_free,
});

const ml = (
  text: string,
  category: CategoryId = "spicy",
  difficulty: Difficulty = "medium",
  is_free = true,
  drink_penalty = 1
): Question => ({
  id: nid(),
  category,
  type: "most_likely",
  text,
  difficulty,
  drink_penalty,
  is_free,
});

const dare = (
  text: string,
  difficulty: Difficulty = "medium",
  is_free = true,
  drink_penalty = 2
): Question => ({
  id: nid(),
  category: "dare",
  type: "dare",
  text,
  difficulty,
  drink_penalty,
  is_free,
});

const wyr = (
  a: string,
  b: string,
  difficulty: Difficulty = "medium",
  is_free = true,
  drink_penalty = 1
): Question => ({
  id: nid(),
  category: "wyr",
  type: "would_you_rather",
  text: `Would you rather...\n\nA) ${a}\n\nOR\n\nB) ${b}`,
  options: [a, b],
  difficulty,
  drink_penalty,
  is_free,
});

export const QUESTIONS: Question[] = [
  // ============================================================
  // 🧠 GENERAL KNOWLEDGE (trivia) — 25
  // ============================================================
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
  t("general", "What is cynophobia a fear of?", "Dogs", ["Spiders", "Clowns", "Heights"], "medium"),
  t("general", "What's the most consumed beverage in the world after water?", "Tea", ["Coffee", "Beer", "Soda"], "medium"),
  t("general", "Which element has the atomic number 1?", "Hydrogen", ["Helium", "Oxygen", "Carbon"], "easy"),
  t("general", "What country has the most time zones?", "France", ["Russia", "USA", "China"], "hard"),
  t("general", "How long is a year on Mercury (Earth days)?", "88 days", ["365 days", "224 days", "687 days"], "hard"),
  t("general", "What's the tallest mountain in the solar system?", "Olympus Mons (Mars)", ["Mount Everest", "Mauna Kea", "K2"], "medium"),
  t("general", "Who painted the ceiling of the Sistine Chapel?", "Michelangelo", ["Leonardo da Vinci", "Raphael", "Donatello"], "easy"),
  t("general", "Sharks existed before what?", "Trees", ["Dinosaurs", "Mammals", "All of the above"], "hard"),
  t("general", "What's the only letter that doesn't appear in any US state name?", "Q", ["Z", "X", "J"], "hard"),
  t("general", "Wombat poop is what shape?", "Cubes", ["Spheres", "Pyramids", "Spirals"], "hard"),
  t("general", "What percent of the human body is water (roughly)?", "60%", ["40%", "80%", "95%"], "medium"),
  t("general", "Which ocean is the largest?", "Pacific", ["Atlantic", "Indian", "Arctic"], "easy"),
  t("general", "A group of flamingos is called a what?", "Flamboyance", ["Pride", "Gaggle", "Flock"], "hard"),

  // ============================================================
  // 🌶️ SPICY — most likely to — 25
  // ============================================================
  ml("Who's most likely to text their ex after 2 drinks?"),
  ml("Who's most likely to cry at a Pixar movie?"),
  ml("Who's most likely to become a reality TV villain?"),
  ml("Who's most likely to get kicked out of a bar — and it not be their fault?"),
  ml("Who's most likely to fake being sick to skip plans?"),
  ml("Who's most likely to ghost someone they went on 5 dates with?"),
  ml("Who's most likely to win a Nobel Prize… for something embarrassing?"),
  ml("Who's most likely to start a cult?"),
  ml("Who's most likely to get arrested at a music festival?"),
  ml("Who's most likely to marry for money?"),
  ml("Who's most likely to end up on a true-crime podcast — as the suspect?"),
  ml("Who's most likely to pretend to laugh at a joke they didn't get?"),
  ml("Who's most likely to fall in love on vacation and never come back?"),
  ml("Who's most likely to forget their own birthday?"),
  ml("Who's most likely to spend a paycheck in one night out?", "spicy", "easy"),
  ml("Who's most likely to slide into someone's DMs at 3am?"),
  ml("Who's most likely to be caught dancing alone in the mirror?"),
  ml("Who's most likely to lie on their resume?"),
  ml("Who's most likely to accidentally like a crush's 2019 photo?"),
  ml("Who's most likely to become famous — and for what?"),
  ml("Who's most likely to get mistaken for a celebrity?"),
  ml("Who's most likely to date someone twice their age?"),
  ml("Who's most likely to leave the group chat on read for 2 days?"),
  ml("Who's most likely to start crying first at a wedding?"),
  ml("Who's most likely to end up owning way too many cats?"),

  // ============================================================
  // 🎬 POP CULTURE (trivia) — 20
  // ============================================================
  t("pop", "What Taylor Swift album contains 'Anti-Hero'?", "Midnights", ["Lover", "Folklore", "1989"], "easy"),
  t("pop", "Who plays Walter White in Breaking Bad?", "Bryan Cranston", ["Aaron Paul", "Bob Odenkirk", "Giancarlo Esposito"], "easy"),
  t("pop", "What's the name of the coffee shop in Friends?", "Central Perk", ["Central Park", "Perk Up", "Java Joe's"], "easy"),
  t("pop", "Which movie won Best Picture at the 2024 Oscars?", "Oppenheimer", ["Barbie", "Poor Things", "Killers of the Flower Moon"], "medium"),
  t("pop", "What does 'Bazinga!' come from?", "The Big Bang Theory", ["Seinfeld", "Community", "Modern Family"], "easy"),
  t("pop", "Who directed Inception?", "Christopher Nolan", ["Denis Villeneuve", "Steven Spielberg", "Ridley Scott"], "easy"),
  t("pop", "What song is the most streamed on Spotify of all time (as of 2024)?", "Blinding Lights", ["Shape of You", "Dance Monkey", "Stay"], "medium"),
  t("pop", "Which rapper had the 'Super Bowl LVI halftime show'?", "Dr. Dre (with many others)", ["Rihanna", "Kendrick Lamar alone", "Jay-Z"], "medium"),
  t("pop", "In Succession, who is the father of the family?", "Logan Roy", ["Kendall Roy", "Connor Roy", "Gerri Kellman"], "medium"),
  t("pop", "What's the highest-grossing film of all time?", "Avatar", ["Avengers: Endgame", "Titanic", "Star Wars: The Force Awakens"], "medium"),
  t("pop", "Which band performed 'Bohemian Rhapsody'?", "Queen", ["The Beatles", "Led Zeppelin", "Pink Floyd"], "easy"),
  t("pop", "What does 'Yeet' originally come from?", "A Vine video (2014)", ["Fortnite", "TikTok", "SNL"], "hard"),
  t("pop", "Who created the show 'Atlanta'?", "Donald Glover", ["Jordan Peele", "Issa Rae", "Kenya Barris"], "hard"),
  t("pop", "What streaming show features 'The Upside Down'?", "Stranger Things", ["Dark", "Wednesday", "Severance"], "easy"),
  t("pop", "Which Marvel movie introduced Spider-Man to the MCU?", "Captain America: Civil War", ["Homecoming", "Infinity War", "Far From Home"], "medium"),
  t("pop", "Who wrote the Harry Potter books?", "J.K. Rowling", ["Stephen King", "Neil Gaiman", "Suzanne Collins"], "easy"),
  t("pop", "What year did TikTok launch globally?", "2018", ["2016", "2020", "2014"], "medium"),
  t("pop", "Which artist released 'Renaissance' in 2022?", "Beyoncé", ["Rihanna", "Drake", "The Weeknd"], "easy"),
  t("pop", "What's the first Pixar movie?", "Toy Story", ["Monsters Inc.", "A Bug's Life", "Finding Nemo"], "easy"),
  t("pop", "Which game had you saying 'Fus Ro Dah'?", "Skyrim", ["Elden Ring", "Oblivion", "Dark Souls"], "medium"),

  // ============================================================
  // 🏆 SPORTS (trivia) — 20
  // ============================================================
  t("sports", "How many players are on a soccer team on the field?", "11", ["10", "9", "12"], "easy"),
  t("sports", "Who has the most NBA championships as a player?", "Bill Russell", ["Michael Jordan", "LeBron James", "Kobe Bryant"], "medium"),
  t("sports", "In what sport would you use a shuttlecock?", "Badminton", ["Table Tennis", "Lacrosse", "Squash"], "easy"),
  t("sports", "Who won the 2022 FIFA World Cup?", "Argentina", ["France", "Brazil", "Germany"], "easy"),
  t("sports", "How long is an Olympic marathon?", "42.195 km", ["40 km", "45 km", "50 km"], "medium"),
  t("sports", "Which country invented modern hockey?", "Canada", ["USA", "Russia", "Sweden"], "medium"),
  t("sports", "How many holes are in a standard round of golf?", "18", ["9", "12", "20"], "easy"),
  t("sports", "Which boxer was known as 'The Greatest'?", "Muhammad Ali", ["Mike Tyson", "Sugar Ray Leonard", "Rocky Marciano"], "easy"),
  t("sports", "Who holds the record for most Grand Slam singles titles (men)?", "Novak Djokovic", ["Rafael Nadal", "Roger Federer", "Pete Sampras"], "medium"),
  t("sports", "In cricket, how many runs is a 'boundary'?", "4 or 6", ["3 or 5", "1 or 2", "10"], "medium"),
  t("sports", "Which sport uses the term 'love' for zero?", "Tennis", ["Badminton", "Squash", "Ping pong"], "easy"),
  t("sports", "Which NFL team has the most Super Bowl wins?", "Pittsburgh Steelers / New England Patriots (tied at 6)", ["Dallas Cowboys", "Green Bay Packers", "San Francisco 49ers"], "hard"),
  t("sports", "What color belt is the highest in Judo?", "Red", ["Black", "Gold", "White"], "hard"),
  t("sports", "Usain Bolt's 100m world record time?", "9.58 seconds", ["9.69", "9.48", "9.72"], "medium"),
  t("sports", "F1: which country is Max Verstappen from?", "Netherlands", ["Belgium", "Germany", "Austria"], "medium"),
  t("sports", "In rugby, how many points is a try worth?", "5", ["3", "7", "6"], "medium"),
  t("sports", "Who won the 2024 Men's Euros?", "Spain", ["England", "France", "Germany"], "medium"),
  t("sports", "What's the diameter of a basketball hoop (inches)?", "18", ["16", "20", "24"], "hard"),
  t("sports", "Who is the all-time leading scorer in the NBA?", "LeBron James", ["Kareem Abdul-Jabbar", "Karl Malone", "Michael Jordan"], "medium"),
  t("sports", "Which sport is nicknamed 'the sweet science'?", "Boxing", ["Fencing", "Gymnastics", "Table Tennis"], "hard"),

  // ============================================================
  // 🎭 DARE OR DRINK — 20
  // ============================================================
  dare("Do your best impression of the person to your left. Everyone votes. If they boo, drink."),
  dare("Text the 5th contact in your phone a single fire emoji 🔥. No explanations."),
  dare("Let the group pick any photo on your phone to post on your story for 10 minutes."),
  dare("Speak in a British accent for the next 3 rounds. Every slip = 1 sip."),
  dare("Call your mom and tell her you love her. No context allowed."),
  dare("Show the group the last thing you searched in incognito mode."),
  dare("Do 10 pushups. If you stop, you drink for every one you missed."),
  dare("Serenade the group with 30 seconds of your favorite song. Badly."),
  dare("Let the person across from you rewrite your Instagram bio for 1 hour."),
  dare("Eat a spoonful of whatever condiment the group chooses."),
  dare("Do your best runway walk across the room. No smiling allowed."),
  dare("Give the group a 30-second TED Talk on something you're weirdly passionate about."),
  dare("Let the group read your last 3 DMs out loud."),
  dare("Swap one article of clothing with the person to your right for the next round."),
  dare("Do your best baby cry for 10 seconds. Commit."),
  dare("Let the group pick your hair/outfit for a mirror selfie. Post it."),
  dare("Call the next person you see on your recent calls and sing happy birthday."),
  dare("Re-enact your most embarrassing childhood moment. Be specific."),
  dare("Text your crush 'I had a dream about you' — no follow-up allowed for 10 min."),
  dare("Let someone else type and send one tweet/post on your account."),

  // ============================================================
  // 🤔 WOULD YOU RATHER — 25
  // ============================================================
  wyr("Always have to sing instead of speak", "Always have to dance everywhere you walk"),
  wyr("Be famous but broke", "Be rich but completely unknown"),
  wyr("Fight 1 horse-sized duck", "Fight 100 duck-sized horses"),
  wyr("Only be able to whisper for the rest of your life", "Only be able to shout for the rest of your life"),
  wyr("Know the date you'll die", "Know how you'll die"),
  wyr("Have your search history made public", "Have your camera roll made public"),
  wyr("Never use a phone again", "Never watch TV/movies again"),
  wyr("Live in a world with no music", "Live in a world with no movies"),
  wyr("Always be 10 minutes late", "Always be 20 minutes early"),
  wyr("Read minds but never turn it off", "Be invisible but only when no one's looking"),
  wyr("Eat only sweet food for life", "Eat only savory food for life"),
  wyr("Speak every language fluently", "Play every instrument masterfully"),
  wyr("Be the funniest person in the room", "Be the smartest person in the room"),
  wyr("Have unlimited money but no friends", "Have amazing friends but be broke"),
  wyr("Sleep 2 hours a night and feel rested", "Sleep 14 hours a night and always be groggy"),
  wyr("Accidentally like your ex's 2014 photo", "Accidentally send a screenshot of them to them"),
  wyr("Date someone who's always 1 hour late", "Date someone who texts 'k' only"),
  wyr("Have no sense of direction", "Have no sense of time"),
  wyr("Be stuck in a room with your last 10 Google searches", "Be stuck with all your exes"),
  wyr("Always have to tell the truth", "Always have to lie"),
  wyr("Age only from the neck up", "Age only from the neck down"),
  wyr("Have a permanent food stuck in your teeth", "Have permanent morning breath"),
  wyr("Live a short happy life", "Live a long boring one"),
  wyr("Swap lives with your best friend for a year", "Swap lives with your worst enemy for a week"),
  wyr("Have to sneeze but never be able to", "Have a permanent itch you can never scratch"),

  // ============================================================
  // 🇱🇧 LEBANESE EDITION — 15 free (rest would be premium)
  // ============================================================
  t("lebanese", "What's the capital of Lebanon?", "Beirut", ["Tripoli", "Sidon", "Byblos"], "easy", true),
  t("lebanese", "'Yalla' means what?", "Come on / Let's go", ["Hello", "Thank you", "Goodbye"], "easy", true),
  t("lebanese", "What's the national dish of Lebanon?", "Kibbeh", ["Tabbouleh", "Hummus", "Shawarma"], "medium", true),
  t("lebanese", "What currency does Lebanon use?", "Lebanese Pound (LBP)", ["Dinar", "Dirham", "Rial"], "easy", true),
  t("lebanese", "What does 'Habibi' mean?", "My love / darling", ["My friend", "My brother", "Hello"], "easy", true),
  t("lebanese", "Which mountain range runs through Lebanon?", "Mount Lebanon", ["Atlas", "Taurus", "Zagros"], "medium", true),
  t("lebanese", "'Ktir helou' means what?", "Very cute / sweet", ["Very tired", "Very expensive", "Very far"], "medium", true),
  t("lebanese", "Which ancient city in Lebanon is one of the oldest continuously inhabited cities?", "Byblos", ["Athens", "Damascus", "Jericho"], "medium", true),
  ml("Who's most likely to say 'yalla bye' and stay for another hour?", "lebanese", "easy", true),
  ml("Who's most likely to argue that their teta's cooking is the best in the world?", "lebanese", "easy", true),
  ml("Who's most likely to get 10 kisses on the cheek at a family gathering?", "lebanese", "easy", true),
  ml("Who's most likely to start a political debate at a wedding?", "lebanese", "medium", true),
  t("lebanese", "What's 'Sahtein' used for?", "Wishing good health / enjoy your meal", ["Goodbye", "Welcome", "Congratulations"], "medium", true),
  dare("Order the next drink entirely in Arabic (or try). Group decides if it counts."),
  dare("Give a 30-second speech on why Lebanese food is the best food on Earth. No pauses."),
];

// Expose a helper for fast category counts
export function countByCategory(cat: CategoryId): number {
  return QUESTIONS.filter((q) => q.category === cat).length;
}
