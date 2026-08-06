import api from "@/config/api";

export type SubmitApplicantPayload = {
  fullName: string;
  phone: string;
  email?: string; // Nên đổi thành optional (?) vì form sidebar email không bắt buộc điền
  source?: string;
  propertySlug?: string;
  note?: string;
  position?: string;
  cvUrl?: string;
};

export const ApplicantService = {
  async submit(payload: SubmitApplicantPayload) {
    // Chuẩn hóa dữ liệu trước khi gửi lên Backend để tránh lỗi Validation
    const cleanedPayload = {
      ...payload,
      fullName: payload.fullName?.trim(), // Xóa khoảng trắng thừa (tránh lỗi dài < 2 ký tự)
      phone: payload.phone?.trim(),
      // Nếu email trống thì truyền undefined để không gửi key này lên (tránh lỗi validate định dạng email trống)
      email: payload.email?.trim() || undefined,
    };

    // backend: POST /applicants
    const res = await api.post("/applicants", cleanedPayload);
    return res.data;
  },

  // Upload file CV lên backend (public endpoint, không cần đăng nhập)
  async uploadCv(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    // backend: POST /applicants/upload-cv
    const res = await api.post("/applicants/upload-cv", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data?.cvUrl ?? res.data?.url ?? "";
  },

  // Tra cứu trạng thái hồ sơ ứng tuyển theo số điện thoại (public)
  async checkStatusByPhone(phone: string) {
    // backend: GET /applicants/public/status?phone=...
    const res = await api.get("/applicants/public/status", {
      params: { phone: phone.trim() },
    });
    return res.data;
  },

  // Lấy danh sách hồ sơ ứng tuyển của người dùng đang đăng nhập (cần token)
  async getMyApplications() {
    // backend: GET /applicants/me
    const res = await api.get("/applicants/me");
    return res.data;
  },
};
