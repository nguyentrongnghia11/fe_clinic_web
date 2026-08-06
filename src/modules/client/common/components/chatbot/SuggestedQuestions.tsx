"use client";

import React from "react";
import { CategoryGroup } from "./chatbotConfig";

type SuggestedQuestionsProps = {
  categories: CategoryGroup[];
  onSelectQuestion: (text: string) => void;
};

const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({
  categories,
  onSelectQuestion,
}) => {
  return (
    <div className="space-y-4 pt-1">
      {categories.map((category) => (
        <div key={category.title} className="space-y-2">
          {/* Tiêu đề nhóm gợi ý kèm icon */}
          <span className="flex items-center gap-1.5 text-[10px] sm:text-xs text-neutral-500 font-black uppercase tracking-wider pl-1">
            <span className="text-sm shrink-0">{category.icon}</span>
            {category.title}
          </span>
          
          {/* Bố cục lưới chữ nhật ngay ngắn */}
          <div className="grid grid-cols-2 gap-2">
            {category.questions.map((q) => (
              <button
                key={q.question}
                type="button"
                onClick={() => onSelectQuestion(q.question)}
                className="w-full text-[11px] sm:text-xs text-neutral-700 bg-white border border-neutral-200/80 hover:bg-gold-50/40 hover:border-gold-300 hover:text-gold-700 active:scale-[0.98] rounded-xl px-3.5 py-3 font-extrabold transition-all duration-200 text-left cursor-pointer shadow-sm shadow-neutral-100/50 flex items-center justify-between"
              >
                <span className="truncate">{q.question}</span>
                <span className="text-[10px] text-neutral-300 group-hover:text-gold-400">→</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SuggestedQuestions;
