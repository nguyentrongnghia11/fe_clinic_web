import type { Post, PostStatus } from "@/modules/client/post/models/post.model";

const APPROVED: PostStatus = "approved" as PostStatus;

const createMockPost = (id: number, overrides: Partial<Post>): Post => ({
  _id: `mock-${id}`,
  slug: `mock-post-${id}`,
  name: "",
  excerpt: "",
  postData: "",
  author: "BĐS Sổ Đỏ",
  thumbnail: `https://picsum.photos/seed/property-${id}/600/400`,
  publishedDate: new Date(2026, 5, 30 - id).toISOString(),
  category: { main: ["Bất động sản"], sub: ["Mẫu"] },
  status: APPROVED,
  isVisible: true,
  ...overrides,
});

export const LATEST_PROJECTS_MOCK: Post[] = [
  createMockPost(1, {
    slug: "du-an-biet-thu-phu-my-hung",
    name: "Dự án biệt thự Phú Mỹ Hưng – Quận 7, sổ đỏ lâu dài",
    excerpt:
      "Tổng hợp 12 căn biệt thự view sông, diện tích 200-450m², pháp lý sổ đỏ lâu dài, hạ tầng đồng bộ, an ninh 24/7.",
    category: { main: ["Bất động sản"], sub: ["Biệt thự"] },
  }),
  createMockPost(2, {
    slug: "can-ho-the-sun-avenue",
    name: "Căn hộ The Sun Avenue – Quận 2, sở hữu 50 năm",
    excerpt:
      "Căn hộ 2PN, 3PN view sông Sài Gòn, giá từ 3.2 tỷ, đã có sổ hồng, nhận nhà ngay, hỗ trợ ngân hàng 70%.",
    category: { main: ["Bất động sản"], sub: ["Căn hộ"] },
  }),
  createMockPost(3, {
    slug: "dat-nen-long-an-gia-re",
    name: "Đất nền Long An – Sổ đỏ chính chủ, giá chỉ từ 1.2 tỷ/nền",
    excerpt:
      "Lô đất 100m² – 200m² ngay mặt tiền, khu dân cư đông đúc, gần chợ, trường học, phù hợp an cư và đầu tư.",
    category: { main: ["Đất nền"], sub: ["Long An"] },
  }),
  createMockPost(4, {
    slug: "nha-pho-thu-duc-cho-thue",
    name: "Nhà phố Thủ Đức – Cho thuê nguyên căn, 4 tầng, 5PN",
    excerpt:
      "Nhà mới xây 2026, hẻm xe hơi, gần chợ Thủ Đức, ĐH Công nghệ, phù hợp gia đình trẻ thuê dài hạn.",
    category: { main: ["Cho thuê"], sub: ["Nhà phố"] },
  }),
  createMockPost(5, {
    slug: "shophouse-bien-hoa",
    name: "Shophouse Biên Hòa – Mặt tiền kinh doanh, sổ đỏ lâu dài",
    excerpt:
      "Dãy shophouse 1 trệt 3 lầu mặt tiền đường lớn, vỉa hè rộng, phù hợp mở cửa hàng, văn phòng, café.",
    category: { main: ["Bất động sản"], sub: ["Shophouse"] },
  }),
  createMockPost(6, {
    slug: "can-ho-binh-thanh-gia-re",
    name: "Căn hộ Bình Thạnh – Giá chỉ từ 2.1 tỷ, đã có sổ hồng",
    excerpt:
      "Căn hộ 2PN, 60m², view thoáng, nội thất cơ bản, gần Landmark, Pearl Plaza, tiện ích đầy đủ.",
    category: { main: ["Bất động sản"], sub: ["Căn hộ"] },
  }),
  createMockPost(7, {
    slug: "dat-vuon-can-tho",
    name: "Đất vườn ven sông Cần Thơ – 500m², có thổ cư",
    excerpt:
      "Đất vườn 500m² ven sông, có 100m² thổ cư, view sông thoáng mát, thích hợp xây nhà vườn nghỉ dưỡng.",
    category: { main: ["Đất nền"], sub: ["Cần Thơ"] },
  }),
  createMockPost(8, {
    slug: "van-phong-quan-1",
    name: "Văn phòng Quận 1 – Cho thuê 80m², full nội thất",
    excerpt:
      "Văn phòng tầng 5, view đẹp, full nội thất (bàn ghế, máy lạnh), gần Bitexco, phù hợp startup, công ty nhỏ.",
    category: { main: ["Cho thuê"], sub: ["Văn phòng"] },
  }),
  createMockPost(9, {
    slug: "nha-mat-tien-binh-duong",
    name: "Nhà mặt tiền Bình Dương – 1 trệt 2 lầu, kinh doanh",
    excerpt:
      "Nhà mặt tiền đường lớn Dĩ An, diện tích 100m², 1 trệt 2 lầu, đang cho thuê 25tr/tháng, sổ đỏ chính chủ.",
    category: { main: ["Bất động sản"], sub: ["Nhà mặt tiền"] },
  }),
  createMockPost(10, {
    slug: "dat-kcn-tay-ninh",
    name: "Đất khu công nghiệp Tây Ninh – 5.000m², sổ đỏ",
    excerpt:
      "Đất KCN 5.000m², đã có sổ đỏ, gần cảng, phù hợp nhà xưởng, kho bãi, đầu tư dài hạn.",
    category: { main: ["Đất nền"], sub: ["KCN"] },
  }),
  createMockPost(11, {
    slug: "can-ho-studio-quan-10",
    name: "Căn hộ studio Quận 10 – 35m², phù hợp đầu tư cho thuê",
    excerpt:
      "Căn hộ studio 35m², full nội thất, có thể cho thuê 12-15tr/tháng, gần ĐH Bách Khoa, vị trí trung tâm.",
    category: { main: ["Bất động sản"], sub: ["Studio"] },
  }),
  createMockPost(12, {
    slug: "biet-thu-bien-vung-tau",
    name: "Biệt thự biển Vũng Tàu – 300m², view trực diện biển",
    excerpt:
      "Biệt thự 3 tầng view biển trực diện, 300m² đất, hồ bơi riêng, bãi tắm riêng, pháp lý sổ đỏ lâu dài.",
    category: { main: ["Bất động sản"], sub: ["Biệt thự biển"] },
  }),
];