"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { Question } from "@/types/game";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { Card } from "@/components/ui/Card";

interface Props {
  question: Question;
  children: React.ReactNode;
}

export function QuestionCard({ question, children }: Props) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question.id}
        initial={{ opacity: 0, rotateY: 90, y: 40 }}
        animate={{ opacity: 1, rotateY: 0, y: 0 }}
        exit={{ opacity: 0, rotateY: -90, y: -40 }}
        transition={{ type: "spring", stiffness: 140, damping: 18 }}
        style={{ transformPerspective: 1000 }}
        className="w-full"
      >
        <Card glow="purple" className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <CategoryBadge category={question.category} />
            <span className="text-xs font-display uppercase tracking-widest text-white/40">
              {question.difficulty}
            </span>
          </div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="font-display text-2xl sm:text-3xl leading-snug text-white mb-6 whitespace-pre-line"
          >
            {question.text}
          </motion.p>
          {children}
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
