export type QuestionType =
  | "trivia"
  | "dare"
  | "vote"
  | "hot_seat"
  | "most_likely"
  | "would_you_rather";

export type Difficulty = "easy" | "medium" | "hard";

export type CategoryId =
  | "general"
  | "spicy"
  | "pop"
  | "sports"
  | "dare"
  | "wyr"
  | "lebanese";

export interface Category {
  id: CategoryId;
  name: string;
  emoji: string;
  color: "pink" | "blue" | "green" | "gold" | "purple";
  isPremium: boolean;
}

export interface TriviaOption {
  text: string;
  is_correct: boolean;
}

export type PackSlug =
  | "party_classics"
  | "spicy_af"
  | "sports_fanatics"
  | "movie_buffs"
  | "lebanese_legends"
  | "couples_night"
  | "never_have_i"
  | "tech_nerds"
  | "party_pass";

export interface Question {
  id: string;
  category: CategoryId;
  pack: PackSlug;
  type: QuestionType;
  text: string;
  options?: TriviaOption[] | string[];
  difficulty: Difficulty;
  drink_penalty: number;
  is_free: boolean;
  is_custom?: boolean;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  drinks: number;
  correct: number;
  wrong: number;
  dares: number;
}

export type GameStatus = "idle" | "playing" | "reveal" | "finished";

export interface GameState {
  players: Player[];
  selectedCategories: CategoryId[];
  selectedPacks: PackSlug[];
  difficulty: Difficulty | "any";
  rounds: number;
  currentRound: number;
  currentPlayerIndex: number;
  currentQuestion: Question | null;
  askedIds: string[];
  status: GameStatus;
  lastResult: "correct" | "wrong" | "drink" | "dare" | null;
}
