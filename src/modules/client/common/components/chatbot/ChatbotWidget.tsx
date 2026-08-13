"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Robot } from "@phosphor-icons/react";
import {
  ChatMessage,
  CHATBOT_WELCOME_MESSAGE,
} from "./chatbotConfig";
import ChatWindow from "./ChatWindow";

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Khởi tạo tin nhắn chào mừng lần đầu khi mở chatbot
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          sender: "bot",
          text: CHATBOT_WELCOME_MESSAGE,
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, messages.length]);

  // Cuộn tự động xuống dưới cùng khi có tin nhắn mới
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // 1. Thêm tin nhắn của user
    const newUserMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: textToSend.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newUserMsg]);
    setInputValue("");

    // 2. Tạo hiệu ứng đang gõ (typing indicator) và trả lời sau 600ms
    setIsTyping(true);
    
    // Nạp động hàm lấy phản hồi để giữ code sạch
    const { getBotResponse } = await import("./chatbotConfig");
    
    setTimeout(() => {
      const botReply = getBotResponse(textToSend);
      const newBotMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "bot",
        text: botReply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, newBotMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleReset = () => {
    setMessages([
      {
        id: "welcome",
        sender: "bot",
        text: CHATBOT_WELCOME_MESSAGE,
        timestamp: new Date(),
      },
    ]);
    setInputValue("");
    setIsTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend(inputValue);
    }
  };

  return (
    <div className="relative pointer-events-auto">
      {/* Nút bấm tròn hiển thị khi chatbot đang đóng, tự động ẩn đi khi mở chatbot. Có hiệu ứng lan tỏa gọn gàng. */}
      {!isOpen && (
        <div className="relative w-12 h-12 sm:w-14 sm:h-14 z-10 flex items-center justify-center">
          {/* Vòng lan tỏa nhỏ gọn */}
          <span className="absolute inset-0 rounded-full bg-amber-400/50 animate-ping opacity-40 pointer-events-none" />

          {/* Pulsing Green Online Status Dot */}
          <span className="absolute top-0 right-0 flex h-3 w-3 z-40">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-white"></span>
          </span>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Mở trợ lý ảo AI"
            title="Mở trợ lý ảo AI"
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-amber-400/50 shadow-md shadow-amber-500/20 bg-white focus:outline-none cursor-pointer overflow-hidden active:scale-95 transition-all duration-300 p-0 flex items-center justify-center"
          >
            <img src="/imgs/layout/BOT_Final_SoDo_v1.png" alt="Trợ lý ảo AI" className="w-full h-full object-cover scale-105" />
          </button>
        </div>
      )}

      {/* Khung Chatbox */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-20 right-6 sm:bottom-24 sm:right-9 w-[340px] sm:w-[380px] h-[480px] sm:h-[520px] border border-[#c9a84c]/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-[10000]"
          >
            <ChatWindow
              messages={messages}
              inputValue={inputValue}
              isTyping={isTyping}
              onClose={() => setIsOpen(false)}
              onReset={handleReset}
              onInputChange={setInputValue}
              onSend={handleSend}
              onKeyDown={handleKeyDown}
              messagesEndRef={messagesEndRef}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatbotWidget;
