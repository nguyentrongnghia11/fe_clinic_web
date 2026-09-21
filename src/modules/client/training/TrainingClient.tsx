"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  FaGraduationCap,
  FaPlayCircle,
  FaExternalLinkAlt,
  FaCheckCircle,
  FaCalendarAlt,
  FaBook,
  FaUserGraduate,
  FaAward,
  FaRocket,
  FaArrowRight,
} from "react-icons/fa";
import {
  Certificate,
  Books,
  Target,
  ChalkboardTeacher,
  Lightning,
  Medal,
  ChartLine,
  Handshake,
} from "@phosphor-icons/react";
import { useAllPosts } from "@/modules/client/post/hooks/usePost";
import { getThumbnailPath } from "@/utils/getThumbnailPath";

const TRAINING_VIDEO_URL = "";
const TRAINING_CENTER_URL = "https://moigioibatdongsansodo.vn/dao-tao-m3712.html";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: "easeOut" } },
};

const CHUONG_TRINH = [
  {
    icon: <ChalkboardTeacher weight="fill" className="text-2xl" />,
    ten: "Tư duy nền tảng & Phẩm chất nghề nghiệp",
    moTa: "Hiểu đúng về nghề môi giới, đạo đức nghề và tư duy phục vụ khách hàng",
  },
  {
    icon: <ChartLine weight="fill" className="text-2xl" />,
    ten: "Định giá bất động sản nhà phố chuyên sâu",
    moTa: "Phương pháp so sánh, khảo sát thực địa và chốt khoảng giá tư vấn",
  },
  {
    icon: <Target weight="fill" className="text-2xl" />,
    ten: "Kỹ năng tìm khách & Chăm sóc khách hàng",
    moTa: "Các kênh tìm khách hiệu quả và quy trình chăm sóc trước - trong - sau giao dịch",
  },
  {
    icon: <Handshake weight="fill" className="text-2xl" />,
    ten: "Pháp lý & Quy trình giao dịch nhà đất",
    moTa: "Sổ đỏ, đặt cọc, công chứng, sang tên và xử lý các tình huống thực chiến",
  },
];

const STATS = [
  { value: "500+", label: "Học viên tốt nghiệp" },
  { value: "98%", label: "Tỷ lệ có việc làm" },
  { value: "8+", label: "Năm kinh nghiệm đào tạo" },
  { value: "50+", label: "Bài giảng video" },
];

const TrainingClient = () => {
  const { data: posts = [], isLoading } = useAllPosts(1, 24);
  const baiDaoTao = posts
    .filter((post) => post.category?.main?.includes("Đào tạo"))
    .slice(0, 6);

  return (
    <div className="w-full bg-charcoal-900 min-h-screen">
      {/* ── Hero Section ── */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-charcoal-900" />
          <img
            src="/imgs/banner/moigioibatdongsansodo2.jpg"
            alt="Đào tạo môi giới bất động sản"
            className="w-full h-full object-cover opacity-15"
          />
          {/* Animated Orbs */}
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-gold-500/15 rounded-full blur-[150px] animate-pulse-slow" />
          <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] bg-gold-400/10 rounded-full blur-[120px] animate-pulse-slow animation-delay-1000" />
        </div>

        {/* Content */}
        <div className="container-luxury relative z-10 py-20">
          <motion.div
            className="max-w-5xl mx-auto text-center"
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            {/* Badge */}
            <motion.div
              variants={scaleIn}
              className="inline-flex items-center gap-3 mb-8 px-6 py-3 rounded-full bg-gold-500/10 backdrop-blur-sm border border-gold-400/30"
            >
              <Certificate weight="fill" className="text-gold-400 text-xl" />
              <span className="text-gold-300 text-sm font-bold tracking-wider uppercase">
                Chương trình đào tạo chuyên nghiệp
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={fadeInUp}
              className="text-5xl md:text-6xl lg:text-7xl font-black text-white mb-6 leading-tight"
            >
              Trở thành
              <br />
              <span className="bg-gradient-to-r from-gold-300 via-gold-400 to-amber-400 bg-clip-text text-transparent">
                Môi giới chuyên nghiệp
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={fadeInUp}
              className="text-xl md:text-2xl text-white/75 mb-12 max-w-2xl mx-auto leading-relaxed"
            >
              Chương trình huấn luyện bài bản từ nền tảng đến thực chiến.
              <br />
              <span className="text-gold-400 font-semibold">Không cần kinh nghiệm — chỉ cần quyết tâm.</span>
            </motion.p>

            {/* Stats */}
            <motion.div
              variants={staggerContainer}
              className="flex flex-wrap items-center justify-center gap-8 md:gap-12"
            >
              {STATS.map((stat) => (
                <motion.div
                  key={stat.label}
                  variants={scaleIn}
                  className="text-center"
                >
                  <p className="text-3xl md:text-4xl font-black text-gold-400">{stat.value}</p>
                  <p className="text-sm text-white/50 mt-1">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2"
          >
            <span className="text-white/40 text-xs uppercase tracking-widest">Cuộn xuống</span>
            <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1">
              <motion.div
                animate={{ y: [0, 16, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="w-1.5 h-3 bg-gold-400 rounded-full"
              />
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Training Program Section ── */}
      <section className="py-20 bg-charcoal-800">
        <div className="container-luxury">
          <motion.div
            className="text-center mb-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Lộ trình đào tạo
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              4 bước đi từ người mới đến chuyên gia môi giới bất động sản
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Video Section */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-3xl overflow-hidden"
            >
              <div className="aspect-video bg-gradient-to-br from-charcoal-800 to-charcoal-900 relative flex items-center justify-center">
                {TRAINING_VIDEO_URL ? (
                  <iframe
                    src={TRAINING_VIDEO_URL}
                    title="Video đào tạo môi giới"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="w-24 h-24 rounded-full bg-gold-500/20 flex items-center justify-center cursor-pointer"
                    >
                      <FaPlayCircle className="text-5xl text-gold-400" />
                    </motion.div>
                    <p className="text-white/50 text-sm">Video đang được cập nhật</p>
                  </div>
                )}
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-white mb-2">Video giới thiệu chương trình</h3>
                <p className="text-white/50 text-sm leading-relaxed">
                  Theo dõi buổi chia sẻ của chuyên gia để hiểu lộ trình trở thành môi giới xuất sắc.
                </p>
              </div>
            </motion.div>

            {/* Steps */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              {CHUONG_TRINH.map((mon, i) => (
                <motion.div
                  key={mon.ten}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ x: 5 }}
                  className="group flex items-start gap-4 bg-charcoal-700/30 backdrop-blur-sm border border-white/5 rounded-2xl p-5 hover:bg-charcoal-700/50 hover:border-gold-400/30 transition-all duration-300"
                >
                  <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gold-500/20 text-gold-400 shrink-0 group-hover:bg-gold-500 group-hover:text-charcoal-900 transition-all duration-300">
                    {mon.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-gold-400 text-xs font-bold">BƯỚC {i + 1}</span>
                    </div>
                    <h4 className="font-bold text-white text-sm mb-1">{mon.ten}</h4>
                    <p className="text-white/50 text-xs leading-relaxed">{mon.moTa}</p>
                  </div>
                </motion.div>
              ))}

              <motion.a
                href={TRAINING_CENTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center justify-center gap-3 mt-6 px-8 py-4 bg-gradient-to-r from-gold-500 to-gold-400 text-charcoal-900 font-bold rounded-lg shadow-lg shadow-gold-500/30 transition-all"
              >
                <span>Xem chi tiết tại Trung tâm đào tạo</span>
                <FaExternalLinkAlt />
              </motion.a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Benefits Section ── */}
      <section className="py-20 bg-gradient-to-b from-charcoal-900 to-charcoal-800">
        <div className="container-luxury">
          <motion.div
            className="text-center mb-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Bạn sẽ nhận được gì?
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Những giá trị cốt lõi từ chương trình đào tạo của chúng tôi
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {[
              {
                icon: <Books weight="fill" className="text-2xl" />,
                title: "Kiến thức chuyên sâu",
                desc: "Từ pháp lý đến marketing bất động sản",
              },
              {
                icon: <Lightning weight="fill" className="text-2xl" />,
                title: "Kỹ năng thực chiến",
                desc: "Học cách chốt deal, đàm phán và xây dựng mạng lưới",
              },
              {
                icon: <Medal weight="fill" className="text-2xl" />,
                title: "Chứng chỉ uy tín",
                desc: "Hoàn thành khóa học được cấp chứng chỉ nghề",
              },
              {
                icon: <ChartLine weight="fill" className="text-2xl" />,
                title: "Lộ trình thăng tiến",
                desc: "Hỗ trợ phát triển sự nghiệp dài hạn",
              },
            ].map((item) => (
              <motion.div
                key={item.title}
                variants={scaleIn}
                className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-gold-400/30 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-gold-500/20 text-gold-400 flex items-center justify-center mb-5 group-hover:bg-gold-500 group-hover:text-charcoal-900 transition-all duration-300">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed group-hover:text-white/60 transition-colors">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Articles Section ── */}
      <section className="py-20 bg-charcoal-800">
        <div className="container-luxury">
          <motion.div
            className="text-center mb-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Bài viết đào tạo
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Kiến thức bổ ích giúp bạn nâng cao kỹ năng môi giới
            </p>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-charcoal-700/50 rounded-2xl overflow-hidden animate-pulse">
                  <div className="bg-charcoal-600 h-48" />
                  <div className="p-5 space-y-3">
                    <div className="bg-charcoal-600 h-4 rounded w-3/4" />
                    <div className="bg-charcoal-600 h-3 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : baiDaoTao.length === 0 ? (
            <div className="text-center py-12">
              <Books weight="light" className="text-6xl text-white/20 mx-auto mb-4" />
              <p className="text-white/40">Chưa có bài viết đào tạo nào. Nội dung sẽ sớm được cập nhật.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {baiDaoTao.map((post, idx) => (
                <motion.div
                  key={post._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Link
                    href={`/${post.slug}`}
                    className="group block bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-gold-400/30 hover:shadow-xl hover:shadow-gold-500/10 transition-all duration-300 hover:-translate-y-1 no-underline h-full"
                  >
                    <div className="overflow-hidden">
                      <img
                        src={getThumbnailPath(post.thumbnail)}
                        alt={post.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-white text-sm mb-2 line-clamp-2 group-hover:text-gold-400 transition-colors leading-snug">
                        {post.name}
                      </h3>
                      <p className="text-white/50 text-xs line-clamp-2 mb-4 leading-relaxed">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-white/30">
                        <FaCalendarAlt className="text-[10px]" />
                        {new Date(post.publishedDate).toLocaleDateString("vi-VN")}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="py-20 bg-charcoal-900">
        <div className="container-luxury">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Sẵn sàng bắt đầu sự nghiệp?
            </h2>
            <p className="text-white/50 max-w-xl mx-auto mb-8">
              Đăng ký ngay để được tư vấn và tham gia khóa đào tạo gần nhất
            </p>
            <motion.a
              href="/recruitment"
              whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(201, 168, 76, 0.3)" }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-gold-500 to-gold-400 text-charcoal-900 font-bold rounded-full shadow-xl shadow-gold-500/30 transition-all"
            >
              <FaUserGraduate />
              <span>Ứng tuyển ngay</span>
              <FaArrowRight />
            </motion.a>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default TrainingClient;
