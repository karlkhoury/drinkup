import type { Category } from "@/types/game";

export const CATEGORIES: Category[] = [
  {
    id: "general",
    name: "General Knowledge",
    emoji: "🧠",
    color: "blue",
    isPremium: false,
  },
  {
    id: "spicy",
    name: "Spicy",
    emoji: "🌶️",
    color: "pink",
    isPremium: false,
  },
  {
    id: "pop",
    name: "Pop Culture",
    emoji: "🎬",
    color: "purple",
    isPremium: false,
  },
  {
    id: "sports",
    name: "Sports",
    emoji: "🏆",
    color: "gold",
    isPremium: false,
  },
  {
    id: "dare",
    name: "Dare or Drink",
    emoji: "🎭",
    color: "green",
    isPremium: false,
  },
  {
    id: "wyr",
    name: "Would You Rather",
    emoji: "🤔",
    color: "blue",
    isPremium: false,
  },
  {
    id: "lebanese",
    name: "Lebanese Edition",
    emoji: "🇱🇧",
    color: "gold",
    isPremium: true,
  },
];
