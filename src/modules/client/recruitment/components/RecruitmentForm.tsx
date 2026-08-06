"use client";

import { motion } from "framer-motion";
import { FaPaperPlane, FaFilePdf, FaFile, FaTimes } from "react-icons/fa";
import { type ChangeEvent, type FormEvent, useRef } from "react";
import { POSITIONS } from "../data/recruitment.data";
import type { FormState } from "../types/recruitment.types";

interface RecruitmentFormProps {
  formData: FormState;
  sending: boolean;
  cvFile: File | null;
  onChange: (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => void;
  onCvChange: (file: File | null) => void;
  onSubmit: (e: FormEvent) => void;
}

export function RecruitmentForm({
  formData,
  sending,
  cvFile,
  onChange,
  onCvChange,
  onSubmit,
}: RecruitmentFormProps) {
  const cvInputRef = useRef<HTMLInputElement>(null);

  const handleCvSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    // Validate: chỉ chấp nhận PDF/DOC/DOCX, tối đa 10MB
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      alert("Vui lòng chọn file định dạng PDF, DOC hoặc DOCX");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("File CV không được vượt quá 10MB");
      e.target.value = "";
      return;
    }
    onCvChange(file);
  };
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-charcoal-900/80 mb-2">
            Họ và tên <span className="text-red-400">*</span>
          </label>
          <input
            name="fullName"
            value={formData.fullName}
            onChange={onChange}
            required
            minLength={2}
            placeholder="Nguyễn Văn A"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-charcoal-900 placeholder:text-charcoal-900/30 focus:outline-none focus:border-gold-400 focus:bg-white/10 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal-900/80 mb-2">
            Số điện thoại <span className="text-red-400">*</span>
          </label>
          <input
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={onChange}
            required
            placeholder="0912345678"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-charcoal-900 placeholder:text-charcoal-900/30 focus:outline-none focus:border-gold-400 focus:bg-white/10 transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal-900/80 mb-2">
          Email <span className="text-red-400">*</span>
        </label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={onChange}
          required
          placeholder="email@gmail.com"
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-charcoal-900 placeholder:text-charcoal-900/30 focus:outline-none focus:border-gold-400 focus:bg-white/10 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal-900/80 mb-2">
          Vị trí ứng tuyển
        </label>
        <select
          name="position"
          value={formData.position}
          onChange={onChange}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-charcoal-900 focus:outline-none focus:border-gold-400 focus:bg-white/10 transition-all [&>option]:bg-charcoal-700"
        >
          <option value="" className="text-charcoal-900/50">
            -- Chọn vị trí --
          </option>
          {POSITIONS.map((pos) => (
            <option key={pos.id} value={pos.title}>
              {pos.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal-900/80 mb-2">
          Lời nhắn (tùy chọn)
        </label>
        <textarea
          name="message"
          value={formData.message}
          onChange={onChange}
          rows={4}
          placeholder="Giới thiệu ngắn về bản thân, kinh nghiệm..."
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-charcoal-900 placeholder:text-charcoal-900/30 focus:outline-none focus:border-gold-400 focus:bg-white/10 transition-all resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal-900/80 mb-2">
          Đính kèm CV (PDF, DOC, DOCX - tối đa 10MB)
        </label>

        <input
          ref={cvInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleCvSelect}
          className="hidden"
        />

        {cvFile ? (
          <div className="flex items-center gap-3 px-4 py-3 bg-white/5 border border-gold-400/40 rounded-xl">
            {cvFile.type === "application/pdf" ? (
              <FaFilePdf className="text-red-500 text-xl shrink-0" />
            ) : (
              <FaFile className="text-gold-400 text-xl shrink-0" />
            )}
            <span className="flex-1 min-w-0 truncate text-sm text-charcoal-900/80">
              {cvFile.name}
            </span>
            <button
              type="button"
              onClick={() => {
                onCvChange(null);
                if (cvInputRef.current) cvInputRef.current.value = "";
              }}
              className="text-charcoal-900/50 hover:text-red-500 transition-colors"
              aria-label="Bỏ file CV"
            >
              <FaTimes />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => cvInputRef.current?.click()}
            className="w-full px-4 py-3 bg-white/5 border border-dashed border-charcoal-900/20 rounded-xl text-charcoal-900/60 hover:border-gold-400 hover:text-charcoal-900/80 transition-all text-sm"
          >
            Chọn file CV...
          </button>
        )}
      </div>

      <motion.button
        type="submit"
        disabled={sending}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-4 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 disabled:opacity-60 disabled:cursor-not-allowed text-charcoal-900 font-bold rounded-xl shadow-lg shadow-gold-500/30 transition-all duration-200 flex items-center justify-center gap-3"
      >
        {sending ? (
          "Đang gửi thông tin..."
        ) : (
          <>
            <FaPaperPlane />
            <span>Gửi hồ sơ ứng tuyển</span>
          </>
        )}
      </motion.button>
    </form>
  );
}
