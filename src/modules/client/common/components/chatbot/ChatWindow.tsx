"use client";

import React from "react";
import { X, PaperPlaneTilt, CircleNotch, Robot, ArrowCounterClockwise } from "@phosphor-icons/react";
import { ChatMessage, CATEGORIZED_QUESTIONS } from "./chatbotConfig";
import SuggestedQuestions from "./SuggestedQuestions";

const formatMessageText = (text: string, isUser: boolean) => {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    // Regex splits: ![alt](url), [text](url), **bold**, *italic*
    const regex = /(!\[.*?\]\(.*?\)|\[.*?\]\(.*?\)|\*\*.*?\*\*|\*.*?\*)/g;
    const parts = line.split(regex);
    const renderedLine = parts.map((part, partIdx) => {
      // 1. Image: ![alt](url)
      if (part.startsWith("![") && part.includes("](") && part.endsWith(")")) {
        const alt = part.slice(2, part.indexOf("]("));
        const url = part.slice(part.indexOf("](") + 2, -1);
        return (
          <img
            key={partIdx}
            src={url}
            alt={alt}
            className="w-full max-w-[280px] rounded-xl my-2 border border-neutral-200/80 shadow-sm block object-cover"
          />
        );
      }
      // 2. Link: [text](url)
      if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
        const textLabel = part.slice(1, part.indexOf("]("));
        const url = part.slice(part.indexOf("](") + 2, -1);
        return (
          <a
            key={partIdx}
            href={url}
            className={`underline font-extrabold transition-all duration-200 hover:opacity-80 inline-flex items-center gap-1 ${isUser ? "text-white" : "text-gold-600 hover:text-gold-700"
              }`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {textLabel}
          </a>
        );
      }
      // 3. Bold: **text**
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={partIdx} className={`font-black ${isUser ? "text-white" : "text-neutral-900"}`}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      // 4. Italic: *text*
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={partIdx} className={`italic ${isUser ? "text-neutral-100" : "text-neutral-600"}`}>
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
    return (
      <React.Fragment key={lineIdx}>
        {lineIdx > 0 && <br />}
        {renderedLine}
      </React.Fragment>
    );
  });
};

type ChatWindowProps = {
  messages: ChatMessage[];
  inputValue: string;
  isTyping: boolean;
  onClose: () => void;
  onReset: () => void;
  onInputChange: (val: string) => void;
  onSend: (text: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
};

const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  inputValue,
  isTyping,
  onClose,
  onReset,
  onInputChange,
  onSend,
  onKeyDown,
  messagesEndRef,
}) => {
  const latestMessageRef = React.useRef<HTMLDivElement | null>(null);

  const lastMsg = messages[messages.length - 1];
  const showSuggestions =
    messages.length > 0 &&
    lastMsg?.sender === "bot" &&
    !isTyping &&
    (lastMsg.id === "welcome" || lastMsg.text.startsWith("⚠️"));

  // Cuộn thông minh: cuộn xuống cuối đối với tin nhắn của user, cuộn đến đầu tin nhắn bot mới đến đối với bot
  React.useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.sender === "user" || lastMsg.id === "welcome") {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      } else {
        latestMessageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [messages, isTyping, messagesEndRef]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#FAF5EB]">
      {/* Header - Luxury Red Theme */}
      <div className="bg-red-600 px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-20 h-20 object-cover shrink-0 shadow-inner">
            <img src="/imgs/layout/BOT_Final_SoDo_v1.png" alt="AI Avatar" className="object-cover" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-white leading-tight">
              Trợ lý ảo Sổ Đỏ
            </h4>
            <span className="text-[10px] text-white/80 font-bold flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Hỗ trợ 24/7
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all duration-150 border border-white/10 cursor-pointer"
            title="Làm mới lịch sử"
            aria-label="Làm mới lịch sử"
          >
            <ArrowCounterClockwise weight="bold" size={14} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all duration-150 border border-white/10 cursor-pointer"
            aria-label="Đóng"
          >
            <X weight="bold" size={14} />
          </button>
        </div>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => {
          const isLatest = index === messages.length - 1;
          return (
            <div
              key={msg.id}
              ref={isLatest ? latestMessageRef : undefined}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
            >
              {msg.id === "welcome" ? (
                /* Thiết kế đặc biệt cho tin nhắn chào mừng (Welcome Banner) tối giản, tinh tế - Nền sáng */
                <div className="w-full bg-white border-2 border-blue-100 text-neutral-800 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col items-center text-center">
                  <div className="absolute -right-10 -top-10 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />

                  {/* AI Assistant Avatar căn giữa */}
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-white border-2 border-emerald-100 p-2 mb-3 shadow-md flex items-center justify-center">
                    <img src="/imgs/logo/logo2.png" alt="Trợ lý ảo VitaCare" className="w-full h-full object-contain" />
                  </div>

                  {/* Tên chatbot */}
                  <h4 className="text-sm sm:text-base font-extrabold text-emerald-700">
                    Trợ lý y tế ảo VitaCare
                  </h4>

                  {/* Lời giới thiệu ngắn gọn */}
                  {/* <p className="text-[11px] sm:text-xs text-neutral-500 mt-1.5 leading-relaxed font-semibold">
                    Hỗ trợ tìm kiếm thông tin dự án, tư vấn pháp lý sổ đỏ & thủ tục ký gửi 24/7.
                  </p> */}

                  {/* Lời chào */}
                  <p className="text-[11px] sm:text-xs text-neutral-600 leading-relaxed font-medium mt-3.5 border-t border-neutral-100 pt-3.5 w-full">
                    {formatMessageText(msg.text, false)}
                  </p>
                </div>
              ) : (
                /* Tin nhắn thông thường */
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm leading-relaxed ${msg.sender === "user"
                    ? "bg-[#15803D] text-white rounded-br-none font-medium shadow-md shadow-[#15803D]/10"
                    : "bg-white text-neutral-800 border border-neutral-200/50 rounded-bl-none border-l-2 border-l-[#c9a84c]"
                    }`}
                >
                  {formatMessageText(msg.text, msg.sender === "user")}
                </div>
              )}
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white text-neutral-500 border border-neutral-200/50 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-[#15803D]/60 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-[#15803D]/60 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-[#15803D]/60 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        {/* Suggested Questions (Big Symmetric Grid, only show on welcome or fallback) */}
        {showSuggestions && (
          <SuggestedQuestions
            categories={CATEGORIZED_QUESTIONS}
            onSelectQuestion={onSend}
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Horizontal Scroll - Show above input box when there are messages and big grid is not showing */}
      {messages.length > 1 && !isTyping && !showSuggestions && (
        <div className="px-3 py-2 bg-white border-t border-neutral-100 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none shrink-0">
          {CATEGORIZED_QUESTIONS.flatMap((cat) => cat.questions).map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSend(q.question)}
              className="inline-block px-3 py-1.5 text-xs font-semibold bg-[#FAF5EB] border border-[#c9a84c]/20 hover:border-[#c9a84c]/60 text-neutral-700 hover:text-gold-700 rounded-full shadow-sm whitespace-nowrap cursor-pointer active:scale-95 transition-all duration-200"
            >
              {q.question}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="p-3 bg-white border-t border-neutral-100 flex items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Nhập nội dung cần tư vấn..."
          className="flex-1 rounded-xl bg-[#FAF5EB] border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D] transition-all duration-200"
        />
        <button
          type="button"
          onClick={() => onSend(inputValue)}
          disabled={!inputValue.trim()}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:pointer-events-none shadow-md shadow-[#15803D]/15 shrink-0 cursor-pointer"
        >
          {isTyping ? (
            <CircleNotch className="animate-spin" size={16} />
          ) : (
            <PaperPlaneTilt weight="bold" size={16} />
          )}
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
