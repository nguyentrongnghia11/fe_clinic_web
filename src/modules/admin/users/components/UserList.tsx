"use client";

import { useState, useEffect } from "react";
import { UserService } from "../services/user.service";
import { User } from "../models/user.model";
import { useAuth } from "@/context/AuthContext";
import {
  MdAdd,
  MdClose,
  MdDelete,
  MdEdit,
  MdArticle,
  MdPersonAdd,
} from "react-icons/md";

interface CreateUserForm {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: string;
  status: string;
}

const ROLES = ["user", "staff", "manager", "admin", "technical"];
const STATUSES = ["active", "inactive", "banned"];

const ROLE_LABELS: Record<string, string> = {
  admin: "Quản trị viên",
  manager: "Quản lý",
  staff: "Nhân viên",
  technical: "Kỹ thuật",
  user: "Người dùng",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Hoạt động",
  inactive: "Không hoạt động",
  banned: "Bị khóa",
};

export default function UserList() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  // Create modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<CreateUserForm>({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    role: "user",
    status: "active",
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof CreateUserForm, string>>
  >({});

  // Edit modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ role: "", status: "" });

  // Delete modal state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

  // Posts dialog state
  const [isPostsOpen, setIsPostsOpen] = useState(false);
  const [postsUser, setPostsUser] = useState<User | null>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const fetchUsers = async () => {
    try {
      const data = await UserService.getAllUsers();
      setUsers(data);
    } catch {
      setToast({ type: "error", msg: "Không thể tải danh sách người dùng" });
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof CreateUserForm, string>> = {};
    if (!form.email) errors.email = "Email là bắt buộc";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errors.email = "Email không hợp lệ";
    if (!form.password) errors.password = "Mật khẩu là bắt buộc";
    else if (form.password.length < 6)
      errors.password = "Mật khẩu phải từ 6 ký tự";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await UserService.createUser({
        email: form.email,
        password: form.password,
        fullName: form.fullName || undefined,
        phone: form.phone || undefined,
        role: form.role,
        status: form.status,
      });
      setToast({ type: "success", msg: "Tạo người dùng thành công!" });
      setIsCreateOpen(false);
      setForm({
        email: "",
        password: "",
        fullName: "",
        phone: "",
        role: "user",
        status: "active",
      });
      setFormErrors({});
      fetchUsers();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể tạo người dùng";
      setToast({
        type: "error",
        msg: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser?.id) return;

    setIsSubmitting(true);
    try {
      await UserService.updateUserInfo({
        id: editUser.id,
        role: editForm.role,
        status: editForm.status,
      } as any);
      setToast({ type: "success", msg: "Cập nhật thành công!" });
      setIsEditOpen(false);
      fetchUsers();
    } catch (err: any) {
      setToast({ type: "error", msg: err.message || "Không thể cập nhật" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteUser?.id) return;

    try {
      await UserService.deleteUser(deleteUser.id);
      setToast({ type: "success", msg: "Xóa người dùng thành công!" });
      setIsDeleteOpen(false);
      fetchUsers();
    } catch (err: any) {
      setToast({
        type: "error",
        msg: err.message || "Không thể xóa người dùng",
      });
    }
  };

  const openEdit = (user: User) => {
    setEditUser(user);
    setEditForm({ role: user.role || "user", status: user.status || "active" });
    setIsEditOpen(true);
  };

  const openDelete = (user: User) => {
    // ❌ Không cho phép xóa tài khoản admin
    if (user.role === "admin") {
      setToast({ type: "error", msg: "Không thể xóa tài khoản quản trị viên" });
      return;
    }
    setDeleteUser(user);
    setIsDeleteOpen(true);
  };

  const openPosts = async (user: User) => {
    if (!user.id) return;
    setPostsUser(user);
    setIsPostsOpen(true);
    setIsLoadingPosts(true);
    try {
      const posts = await UserService.getMyPosts(1, 10, user.id);
      setUserPosts(posts.data || []);
    } catch {
      setUserPosts([]);
    } finally {
      setIsLoadingPosts(false);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700";
      case "inactive":
        return "bg-amber-100 text-amber-700";
      case "banned":
        return "bg-red-100 text-red-700";
      default:
        return "bg-neutral-100 text-neutral-600";
    }
  };

  const getRoleColor = (role?: string) => {
    switch (role) {
      case "admin":
        return "bg-brand/10 text-brand";
      case "manager":
        return "bg-purple-100 text-purple-700";
      case "staff":
        return "bg-amber-100 text-amber-700";
      case "technical":
        return "bg-cyan-100 text-cyan-700";
      default:
        return "bg-neutral-100 text-neutral-600";
    }
  };

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">Người dùng</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {users.length} người dùng
          </p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <MdPersonAdd size={18} />
          Thêm người dùng
        </button>
      </div>

      {/* ── Toast ── */}
      {toast && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-medium text-white ${toast.type === "success" ? "bg-emerald-500" : "bg-red-500"} animate-slide-up`}
        >
          {toast.msg}
        </div>
      )}

      {/* ── Table ── */}
      <div className="admin-card p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-neutral-400">
            <MdPersonAdd size={48} className="mb-3 opacity-30" />
            <p className="text-sm">Chưa có người dùng nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    Người dùng
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden md:table-cell">
                    Email
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden lg:table-cell">
                    Vai trò
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden lg:table-cell">
                    Trạng thái
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-neutral-50/60 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt=""
                            className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center text-sm font-semibold flex-shrink-0">
                            {user.fullName?.[0] || user.email[0].toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-neutral-800 truncate">
                            {user.fullName || (
                              <span className="text-neutral-400 italic">
                                Chưa đặt tên
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-neutral-400 md:hidden truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <p className="text-sm text-neutral-600 truncate">
                        {user.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}
                      >
                        {ROLE_LABELS[user.role || "user"] || user.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}
                      >
                        {STATUS_LABELS[user.status || "active"] || user.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openPosts(user)}
                          className="p-2 rounded-lg text-neutral-400 hover:text-brand hover:bg-brand/10 transition-colors"
                          title="Xem bài viết"
                        >
                          <MdArticle size={18} />
                        </button>
                        <button
                          onClick={() => openEdit(user)}
                          className="p-2 rounded-lg text-neutral-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                          title="Sửa"
                        >
                          <MdEdit size={18} />
                        </button>
                        <button
                          onClick={() => openDelete(user)}
                          className="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Xóa"
                        >
                          <MdDelete size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Create Modal ── */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
          onClick={() => setIsCreateOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center">
                  <MdPersonAdd size={18} className="text-brand" />
                </div>
                <h2 className="text-lg font-semibold text-neutral-800">
                  Thêm người dùng
                </h2>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                <MdClose size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`admin-input ${formErrors.email ? "border-red-400 focus:border-red-500 focus:ring-red-200" : ""}`}
                  placeholder="email@example.com"
                />
                {formErrors.email && (
                  <p className="text-xs text-red-500 mt-1">
                    {formErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Mật khẩu <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className={`admin-input ${formErrors.password ? "border-red-400 focus:border-red-500 focus:ring-red-200" : ""}`}
                  placeholder="Ít nhất 6 ký tự"
                />
                {formErrors.password && (
                  <p className="text-xs text-red-500 mt-1">
                    {formErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Họ tên
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  className="admin-input"
                  placeholder="Nguyễn Văn A"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="admin-input"
                  placeholder="0901 234 567"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Vai trò
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="admin-input"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Trạng thái
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="admin-input"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="btn-outline flex-1"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1 inline-flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <MdAdd size={16} />
                      Tạo
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {isEditOpen && editUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
          onClick={() => setIsEditOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                  <MdEdit size={18} className="text-green-600" />
                </div>
                <h2 className="text-lg font-semibold text-neutral-800">
                  Sửa người dùng
                </h2>
              </div>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                <MdClose size={20} />
              </button>
            </div>

            <form onSubmit={handleEdit} className="p-6 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl">
                {editUser.avatar ? (
                  <img
                    src={editUser.avatar}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center text-sm font-semibold">
                    {editUser.fullName?.[0] || editUser.email[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-neutral-800">
                    {editUser.fullName || "Chưa đặt tên"}
                  </p>
                  <p className="text-xs text-neutral-500">{editUser.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Vai trò
                  </label>
                  <select
                    value={editForm.role}
                    onChange={(e) =>
                      setEditForm({ ...editForm, role: e.target.value })
                    }
                    className="admin-input"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Trạng thái
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) =>
                      setEditForm({ ...editForm, status: e.target.value })
                    }
                    className="admin-input"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="btn-outline flex-1"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1 inline-flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Lưu thay đổi"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      {isDeleteOpen && deleteUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
          onClick={() => setIsDeleteOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
                <MdDelete size={24} className="text-red-500" />
              </div>
              <h2 className="text-lg font-semibold text-neutral-800 text-center mb-2">
                Xóa người dùng?
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-6">
                Bạn có chắc muốn xóa{" "}
                <strong>{deleteUser.fullName || deleteUser.email}</strong>? Hành
                động này không thể hoàn tác.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsDeleteOpen(false)}
                  className="btn-outline flex-1"
                >
                  Hủy
                </button>
                <button onClick={handleDelete} className="btn-danger flex-1">
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Posts Dialog ── */}
      {isPostsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
          onClick={() => setIsPostsOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <MdArticle size={18} className="text-emerald-600" />
                </div>
                <h2 className="text-lg font-semibold text-neutral-800">
                  Bài viết của {postsUser?.fullName || postsUser?.email}
                </h2>
              </div>
              <button
                onClick={() => setIsPostsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                <MdClose size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {isLoadingPosts ? (
                <div className="flex items-center justify-center py-10">
                  <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
                </div>
              ) : userPosts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-neutral-400">
                  <MdArticle size={40} className="mb-2 opacity-30" />
                  <p className="text-sm">Người dùng chưa có bài viết nào</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {userPosts.map((post) => (
                    <div
                      key={post.slug}
                      className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-800 truncate">
                          {post.name}
                        </p>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {post.createdAt
                            ? new Date(post.createdAt).toLocaleDateString(
                                "vi-VN",
                              )
                            : ""}
                        </p>
                      </div>
                      <span
                        className={`flex-shrink-0 ml-3 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(post.status)}`}
                      >
                        {STATUS_LABELS[post.status] || post.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
