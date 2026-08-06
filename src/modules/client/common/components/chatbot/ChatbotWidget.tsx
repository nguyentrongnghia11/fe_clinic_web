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
      {/* Nút bấm tròn hiển thị khi chatbot đang đóng, tự động ẩn đi khi mở chatbot. Có hiệu ứng lan tỏa nhẹ nhàng. */}
      {!isOpen && (
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 z-10 flex items-center justify-center">
          {/* Vòng lan tỏa - đặt ở wrapper cùng kích thước button để căn giữa chuẩn */}
          <span className="absolute inset-0 m-auto w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 animate-ping opacity-60 pointer-events-none" />
          <span className="absolute inset-0 m-auto w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 animate-ping opacity-40 pointer-events-none [animation-delay:0.4s]" />

          {/* Pulsing Green Online Status Dot - Đặt ngoài button để không bị overflow-hidden che mất */}
          <span className="absolute top-1 right-1 sm:top-2 sm:right-2 flex h-3.5 w-3.5 z-40">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500 border border-white"></span>
          </span>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Mở trợ lý ảo Sổ Đỏ"
            title="Mở trợ lý ảo Sổ Đỏ"
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full focus:outline-none cursor-pointer overflow-hidden active:scale-95 transition-all duration-300 p-0"
          >
            <img src="/imgs/layout/BOT_Final_SoDo_v1.png" alt="Trợ lý ảo Sổ Đỏ" className="w-full h-full object-cover scale-95" />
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
            className="fixed bottom-20 right-3 sm:bottom-24 sm:right-6 w-[340px] sm:w-[380px] h-[480px] sm:h-[520px] border border-[#c9a84c]/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-[10000]"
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
