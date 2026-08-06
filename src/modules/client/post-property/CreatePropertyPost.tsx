"use client";

import { FaHome } from "react-icons/fa";
import Link from "next/link";
import PropertyPostForm from "./components/PropertyPostForm";

const CreatePropertyPost: React.FC = () => {
  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="bg-white border-b border-neutral-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 py-3 text-sm text-neutral-500">
            <Link href="/" className="hover:text-brand transition-colors">Trang chủ</Link>
            <span>/</span>
            <Link href="/post-property" className="hover:text-brand transition-colors">Quản lý tin đăng</Link>
            <span>/</span>
            <span className="text-neutral-900 font-medium">Đăng tin mới</span>
          </div>
          <div className="flex items-center gap-3 pb-4">
            <div className="w-10 h-10 rounded-lg bg-brand flex items-center justify-center text-white">
              <FaHome className="text-lg" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">Đăng tin mới</h1>
              <p className="text-sm text-neutral-500">Điền thông tin bên dưới để tạo tin bất động sản mới</p>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-6">
        <PropertyPostForm onSuccess={() => { window.location.href = '/post-property'; }} />
      </div>
    </div>
  );
};

export default CreatePropertyPost; 