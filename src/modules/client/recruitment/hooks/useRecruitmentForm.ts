"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { PHONE_REGEX } from "../data/recruitment.constants";
import type { FormState } from "../types/recruitment.types";

const initialForm: FormState = {
  fullName: "",
  phone: "",
  email: "",
  position: "",
  message: "",
};

export function useRecruitmentForm() {
  const [formData, setFormData] = useState<FormState>(initialForm);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCvChange = (file: File | null) => {
    setCvFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (formData.fullName.trim().length < 2) {
      toast.error("Vui lòng nhập họ tên đầy đủ");
      return;
    }
    if (!PHONE_REGEX.test(formData.phone.trim())) {
      toast.error("Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)");
      return;
    }

    setSending(true);
    try {
      const { ApplicantService } =
        await import("../../contacts/services/applicant.service");

      // Upload file CV trước nếu có, lấy URL
      let cvUrl = "";
      if (cvFile) {
        cvUrl = await ApplicantService.uploadCv(cvFile);
      }

      await ApplicantService.submit({
        fullName: formData.fullName,
        phone: formData.phone,
        email: formData.email,
        source: "other",
        position: formData.position,
        note: formData.message,
        cvUrl: cvUrl || undefined,
      });
      setSubmitted(true);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || (error instanceof Error ? error.message : "");
      toast.error(message || "Gửi hồ sơ thất bại, vui lòng thử lại");
    } finally {
      setSending(false);
    }
  };

  return {
    formData,
    sending,
    submitted,
    cvFile,
    handleChange,
    handleCvChange,
    handleSubmit,
  };
}
