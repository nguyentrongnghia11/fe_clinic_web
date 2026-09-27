"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  GraduationCap,
  Award,
  BookOpen,
  Calendar,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Stethoscope,
  Play,
  Clock,
  Users,
} from "lucide-react";
import { useAllPosts } from "@/modules/client/post/hooks/usePost";
import { getThumbnailPath } from "@/utils/getThumbnailPath";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const TRAINING_MODULES = [
  {
    icon: <Stethoscope className="w-6 h-6 text-emerald-600" />,
    title: "Kỹ năng chẩn đoán & Thực hành lâm sàng",
    desc: "Cập nhật các hướng dẫn điều trị mới nhất của Bộ Y tế và các hiệp hội y khoa quốc tế.",
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
    title: "Kiểm soát nhiễm khuẩn chuẩn JCI",
    desc: "Quy trình vô khuẩn, phân luồng bệnh nhân và an toàn phòng khám đa chi nhánh.",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-emerald-600" />,
    title: "Ứng dụng AI y khoa & Bệnh án điện tử",
    desc: "Khai thác tối ưu phần mềm quản trị phòng khám, hệ thống hỗ trợ chỉ định xét nghiệm.",
  },
  {
    icon: <Users className="w-6 h-6 text-emerald-600" />,
    title: "Giao tiếp y khoa & Trải nghiệm người bệnh",
    desc: "Nâng cao kỹ năng tư vấn, thấu cảm và giải thích phác đồ điều trị tận tâm.",
  },
];

const STATS = [
  { value: "1.200+", label: "Giờ đào tạo CME mỗi năm" },
  { value: "100%", label: "Bác sĩ & Điều dưỡng đạt chuẩn" },
  { value: "20+", label: "Chuyên đề hội thảo y khoa" },
  { value: "15+", label: "Chuyên gia tuyến đầu thỉnh giảng" },
];

const TrainingClient = () => {
  const { data: posts = [], isLoading } = useAllPosts(1, 24);
  const trainingPosts = posts
    .filter((post) => post.category?.main?.includes("Đào tạo") || post.category?.main?.includes("Y khoa"))
    .slice(0, 6);

  return (
    <div className="w-full bg-slate-50 min-h-screen text-slate-800">
      {/* ── Hero Section ── */}
      <section className="relative min-h-[500px] sm:min-h-[580px] flex items-center overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=80"
            alt="Đào tạo Y khoa liên tục VitaCare"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        </div>

        <div className="container-luxury relative z-10 py-16 sm:py-24">
          <motion.div
            className="max-w-3xl space-y-4"
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <GraduationCap className="w-4 h-4" />
              <span>Chương trình Đào tạo Y khoa Liên tục (CME)</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
              Phát triển năng lực <br />
              <span className="text-emerald-400">Chuyên môn y tế chuẩn mực</span>
            </h1>

            <p className="text-xs sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              VitaCare Clinic cam kết chuẩn hóa và nâng cao năng lực lâm sàng cho toàn bộ đội ngũ y bác sĩ, điều dưỡng thông qua các khóa huấn luyện chuyên sâu định kỳ.
            </p>

            {/* Stats */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/10">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <p className="text-xl sm:text-2xl font-black text-emerald-400">{stat.value}</p>
                  <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-snug">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Training Modules ── */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="container-luxury">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Khung chương trình</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Các chuyên đề đào tạo trọng tâm
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Thiết kế khoa học kết hợp giữa lý thuyết y học chứng cứ và thực hành tình huống lâm sàng thực tế.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRAINING_MODULES.map((mon, i) => (
              <motion.div
                key={mon.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center mb-4">
                    {mon.icon}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base mb-2">{mon.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{mon.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Cấp chứng chỉ hoàn thành</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Articles & Materials Section ── */}
      <section className="py-12 sm:py-16 bg-slate-50 border-t border-slate-200">
        <div className="container-luxury">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Tài liệu & Bài viết</span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
                Kiến thức y khoa bổ trợ
              </h2>
            </div>
            <Link
              href="/tin-tuc"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700 hover:underline"
            >
              <span>Xem tất cả tin tức y khoa</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 h-64 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(trainingPosts.length > 0 ? trainingPosts : posts.slice(0, 3)).map((post) => (
                <Link
                  key={post._id}
                  href={`/${post.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={getThumbnailPath(post.thumbnail)}
                        alt={post.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4 sm:p-5">
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-700 transition line-clamp-2 leading-snug mb-1.5">
                        {post.name}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{new Date(post.publishedDate).toLocaleDateString("vi-VN")}</span>
                    </span>
                    <span className="font-semibold text-emerald-700 group-hover:translate-x-1 transition-transform">
                      Đọc tiếp →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Join Team CTA ── */}
      <section className="py-14 sm:py-18 bg-slate-900 text-white border-t border-slate-800">
        <div className="container-luxury text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
            <Award className="w-3.5 h-3.5" />
            Cơ hội nghề nghiệp tại VitaCare
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Gia nhập đội ngũ y bác sĩ tài năng
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Chúng tôi luôn chào đón các bác sĩ, điều dưỡng và kỹ thuật viên y tế tâm huyết cùng đồng hành kiến tạo hệ thống phòng khám chất lượng cao.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer shadow-xs"
            >
              <Users className="w-4 h-4" />
              <span>Liên hệ hợp tác & đào tạo</span>
            </Link>
            <Link
              href="/about"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition cursor-pointer"
            >
              <span>Về chúng tôi</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TrainingClient;
