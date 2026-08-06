import { Post, PostStatus } from "../models/post.model";

export interface SubCategory {
  name: string;
}

export interface TreeCategory {
  name: string;
  subs: SubCategory[];
}

export const SAMPLE_POSTS: Post[] = [
  {
    _id: "1",
    slug: "ung-dung-ai-trong-chan-doan-ung-thu-som",
    name: "Ứng dụng AI trong chẩn đoán ung thư sớm: Bước tiến mới tại Việt Nam",
    excerpt: "Các chuyên gia đang triển khai hệ thống phân tích hình ảnh AI giúp tăng tỉ lệ chẩn đoán chính xác lên đến 98%, giúp phát hiện tế bào ung thư từ giai đoạn khởi phát cực sớm.",
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAyBUOpr1LN4UdueyT1bCZ1gKwGsvmEOKfNQPezJPpiAimtboyK-oSN8sHy9Ss53PvDrTMX1jCx1Lkv-K4txO0nLRxfZMOXtvX-5V96g3yW3GSmtFX_oeOJRcaorM1FwZofLZC5_-nuDRUIivCH4IopgpKN_DGSfdAQfMdwP9j14JKJ3LXwzmgTLeijwryvqJSFgoTisIiJ2Q9l_GO6E6JyRJJjzZA15JiTeaEjtccZ1RLa5qiklDcDygtJXq0cmyMsgtyuFh3Z",
    category: { main: ["Y học hiện đại"], sub: ["Công nghệ y tế"] },
    status: PostStatus.Approved,
    isVisible: true,
    publishedDate: new Date().toISOString(),
    postData: "Công nghệ trí tuệ nhân tạo đang làm thay đổi diện mạo ngành y tế Việt Nam. Việc ứng dụng thuật toán học sâu giúp các bác sĩ chuẩn đoán nhanh và chính xác hơn bao giờ hết.",
    author: "MediLink Global",
  },
  {
    _id: "2",
    slug: "che-do-an-dia-trung-hai-cho-tim-mach",
    name: "Chế độ ăn Địa Trung Hải: Bí quyết cho trái tim khỏe mạnh",
    excerpt: "Phân tích chi tiết về lợi ích của chế độ ăn giàu rau xanh, dầu ô liu, cá biển và các loại hạt đối với sức khỏe hệ tim mạch và phòng ngừa đột quỵ hiệu quả.",
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtEqaq1g7DoduDVU7d-uN6Mq8wnhW__5jGJS8JmOyHq8mwMYA6eFfyLEr4tmG7nQXcAh_uSdIPECBZPdg8zaYpnt6TUifWAQjzQrs3_lI7TgEKP6Sqc6LAM9tLltpiBKj6VH-o7boSHKlhU1OF082maonrSbLedLpz483_6e16Wixccp5WPr7y01--xddyXQiFvbqdIPSRVqWbNtLL6NT2v1q0TPF260CvbiN-NNmufkl96Eui8PQxY3pttPdycX8iKGjBmi6F",
    category: { main: ["Dinh dưỡng"], sub: ["Tim mạch"] },
    status: PostStatus.Approved,
    isVisible: true,
    publishedDate: new Date(Date.now() - 86400000).toISOString(),
    postData: "Dinh dưỡng đóng vai trò cốt lõi trong sức khỏe tim mạch. Chế độ ăn Địa Trung Hải đã được chứng minh lâm sàng giúp giảm nguy cơ xơ vữa động mạch.",
    author: "BS. Nguyễn Minh",
  },
  {
    _id: "3",
    slug: "5-cach-giam-cang-thang-cong-viec",
    name: "5 Cách giảm căng thẳng công việc cho nhân viên văn phòng",
    excerpt: "Những bài tập thể chất đơn giản, kỹ thuật thở sâu, và phương pháp thiền chánh niệm giúp giảm tải stress căng thẳng hiệu quả ngay tại bàn làm việc.",
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuDUfOn_VMRqtth4u2Jp03c3mvLxvxn5silMPgCjjpSkBVyq2_fBII7H3MH7qWJUIIv9KX7WUI5e_qwc6tGx83K2WHerLzNv0C7HbTEkcDHSBETmBGYkT2YTivYPIE5rMUIvO4lI0A4ZgMGZL3cWiR3wnt2LsUcgRlYra41nQGOzpF3HhuQVhnrcuo3XpOPcEPbN0gXIJhhvkhPTt2UxtklqgS1-FY7xWdShyScTNsrFKIP5tyxKnbKHWH7M5SoxDOQA6areYhfP",
    category: { main: ["Sức khỏe tinh thần"], sub: ["Tâm lý học"] },
    status: PostStatus.Approved,
    isVisible: true,
    publishedDate: new Date(Date.now() - 172800000).toISOString(),
    postData: "Stress kéo dài có thể gây suy giảm miễn dịch nghiêm trọng. Học cách kiểm soát cảm xúc qua chánh niệm để duy trì cơ thể dẻo dai.",
    author: "ThS. Lê Thị Mai",
  },
  {
    _id: "4",
    slug: "vac-xin-the-he-moi-bao-ve-tron-doi",
    name: "Vắc-xin thế hệ mới và khả năng bảo vệ trọn đời",
    excerpt: "Sự phát triển vượt bậc của công nghệ vắc-xin thế hệ mới hứa hẹn bảo vệ con người trước hàng loạt biến chủng vi-rút nguy hiểm chỉ trong một liều duy nhất.",
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuCIUteIjrMbEZtyr5t7mZYgJk8vWct9HYZYGKSzCH9eg9xqqp1tvvn_F0o322cedCAbLqSqGQOtWgd5QMQMm1418Y00avd9gqaKnVBlyAuT9lj3kfV2yx6i1v2LNx4S-fWHzgrjZ5m3Gu02PD-3Jfeaj3ULqYDoHrEDYBecJ8Z7bhE0Yn2-eRcZWb4upcuBvWsklcWcIKj6V7wtnnoMf_i0Ki1Y-HqpJvJ2SdD3p8aenckf1N8SOwuDKsfcRqv8O5H9HQzzdbUX",
    category: { main: ["Y học hiện đại"], sub: ["Miễn dịch học"] },
    status: PostStatus.Approved,
    isVisible: true,
    publishedDate: new Date(Date.now() - 259200000).toISOString(),
    postData: "Vắc-xin là phát minh y học vĩ đại giúp cứu sống hàng triệu người mỗi năm. Những cải tiến mới sẽ định hình y học tương lai.",
    author: "MediLink Global",
  },
  {
    _id: "5",
    slug: "tam-soat-suc-khoe-chu-dong",
    name: "Tầm quan trọng của tầm soát sức khỏe chủ động định kỳ",
    excerpt: "Vì sao việc kiểm tra sức khỏe định kỳ tối thiểu 6 tháng một lần giúp phát hiện sớm đến 90% các bệnh lý nguy hiểm và tiết kiệm chi phí điều trị về sau.",
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAu2Ee0I3FKsPhlmjcCE75GapMeDf2RT3rwMHFR0TpBNljtzGD7u9YmKmvcJjAmVzF3U6Rql12KPWHvCuYT-DsZ-4omGc4NXUP6NiD3ihaFaXnkQuQr1JYxyYzXzk0UAvbZK5KMel2JU6K2sw_BdiJ2Gfx7dMC0X5b1pS0Ixk2bLlphp26JiOgTPFJF8TKy5TaqZbP7atecBBrXxrxpc5W7cH04o1dWBpmMoQSBmnq6pIUC7wi7FnA532pJO3BvAYyjctqDex0T",
    category: { main: ["Y học thường thức"], sub: ["Khám tổng quát"] },
    status: PostStatus.Approved,
    isVisible: true,
    publishedDate: new Date(Date.now() - 345600000).toISOString(),
    postData: "Chủ động kiểm soát các chỉ số sinh hóa máu giúp kiểm soát tình trạng tiểu đường, cao huyết áp hiệu quả.",
    author: "BS. Nguyễn Văn An",
  },
];

export const CATEGORIES = [
  { name: "Tin tức" },
  { name: "Dinh dưỡng" },
  { name: "Sức khỏe tinh thần" },
  { name: "Y học hiện đại" },
  { name: "Y học thường thức" },
  { name: "Tất cả" },
];

export const CATEGORY_TREE: TreeCategory[] = [
  {
    name: "Tin tức",
    subs: [{ name: "Y học thường thức" }, { name: "Hoạt động cộng đồng" }],
  },
  {
    name: "Dinh dưỡng",
    subs: [{ name: "Chế độ ăn kiêng" }, { name: "Bổ sung vitamin" }],
  },
  {
    name: "Sức khỏe tinh thần",
    subs: [{ name: "Giảm stress" }, { name: "Tâm lý học lâm sàng" }],
  },
  {
    name: "Y học hiện đại",
    subs: [{ name: "Trí tuệ nhân tạo y học" }, { name: "Vắc-xin mới" }],
  },
];

export const MOCK_RECENT_POSTS: Post[] = [
  {
    _id: "mock-recent-1",
    name: "Ứng dụng AI trong chẩn đoán ung thư sớm: Bước tiến mới tại Việt Nam",
    slug: "ung-dung-ai-trong-chan-doan-ung-thu-som",
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAyBUOpr1LN4UdueyT1bCZ1gKwGsvmEOKfNQPezJPpiAimtboyK-oSN8sHy9Ss53PvDrTMX1jCx1Lkv-K4txO0nLRxfZMOXtvX-5V96g3yW3GSmtFX_oeOJRcaorM1FwZofLZC5_-nuDRUIivCH4IopgpKN_DGSfdAQfMdwP9j14JKJ3LXwzmgTLeijwryvqJSFgoTisIiJ2Q9l_GO6E6JyRJJjzZA15JiTeaEjtccZ1RLa5qiklDcDygtJXq0cmyMsgtyuFh3Z",
    excerpt: "Các chuyên gia đang triển khai hệ thống phân tích hình ảnh AI giúp tăng tỉ lệ chẩn đoán chính xác lên đến 98%...",
    category: { main: ["Y học hiện đại"], sub: [] },
    publishedDate: "2026-08-01T08:00:00.000Z",
    author: "MediLink Global",
    postData: "",
    status: PostStatus.Approved,
    isVisible: true,
  },
  {
    _id: "mock-recent-2",
    name: "Chế độ ăn Địa Trung Hải: Bí quyết cho trái tim khỏe mạnh",
    slug: "che-do-an-dia-trung-hai-cho-tim-mach",
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtEqaq1g7DoduDVU7d-uN6Mq8wnhW__5jGJS8JmOyHq8mwMYA6eFfyLEr4tmG7nQXcAh_uSdIPECBZPdg8zaYpnt6TUifWAQjzQrs3_lI7TgEKP6Sqc6LAM9tLltpiBKj6VH-o7boSHKlhU1OF082maonrSbLedLpz483_6e16Wixccp5WPr7y01--xddyXQiFvbqdIPSRVqWbNtLL6NT2v1q0TPF260CvbiN-NNmufkl96Eui8PQxY3pttPdycX8iKGjBmi6F",
    excerpt: "Phân tích chi tiết về lợi ích của chế độ ăn giàu rau xanh, dầu ô liu và các loại hạt đối với sức khỏe hệ tim mạch.",
    category: { main: ["Dinh dưỡng"], sub: [] },
    publishedDate: "2026-07-28T09:15:00.000Z",
    author: "BS. Nguyễn Minh",
    postData: "",
    status: PostStatus.Approved,
    isVisible: true,
  },
];

export const MOCK_FALLBACK_POSTS: Record<string, Post> = {};

export const getFallbackPost = (slug: string): Post => {
  const existingPost = SAMPLE_POSTS.find((p) => p.slug === slug) ||
    MOCK_RECENT_POSTS.find((p) => p.slug === slug);

  const postInfoMap: Record<string, { name: string; thumbnail: string; category: string[] }> = {
    "ung-dung-ai-trong-chan-doan-ung-thu-som": {
      name: "Ứng dụng AI trong chẩn đoán ung thư sớm: Bước tiến mới tại Việt Nam",
      thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAyBUOpr1LN4UdueyT1bCZ1gKwGsvmEOKfNQPezJPpiAimtboyK-oSN8sHy9Ss53PvDrTMX1jCx1Lkv-K4txO0nLRxfZMOXtvX-5V96g3yW3GSmtFX_oeOJRcaorM1FwZofLZC5_-nuDRUIivCH4IopgpKN_DGSfdAQfMdwP9j14JKJ3LXwzmgTLeijwryvqJSFgoTisIiJ2Q9l_GO6E6JyRJJjzZA15JiTeaEjtccZ1RLa5qiklDcDygtJXq0cmyMsgtyuFh3Z",
      category: ["Y học hiện đại"]
    },
    "che-do-an-dia-trung-hai-cho-tim-mach": {
      name: "Chế độ ăn Địa Trung Hải: Bí quyết cho trái tim khỏe mạnh",
      thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtEqaq1g7DoduDVU7d-uN6Mq8wnhW__5jGJS8JmOyHq8mwMYA6eFfyLEr4tmG7nQXcAh_uSdIPECBZPdg8zaYpnt6TUifWAQjzQrs3_lI7TgEKP6Sqc6LAM9tLltpiBKj6VH-o7boSHKlhU1OF082maonrSbLedLpz483_6e16Wixccp5WPr7y01--xddyXQiFvbqdIPSRVqWbNtLL6NT2v1q0TPF260CvbiN-NNmufkl96Eui8PQxY3pttPdycX8iKGjBmi6F",
      category: ["Dinh dưỡng"]
    },
    "5-cach-giam-cang-thang-cong-viec": {
      name: "5 Cách giảm căng thẳng công việc cho nhân viên văn phòng",
      thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuDUfOn_VMRqtth4u2Jp03c3mvLxvxn5silMPgCjjpSkBVyq2_fBII7H3MH7qWJUIIv9KX7WUI5e_qwc6tGx83K2WHerLzNv0C7HbTEkcDHSBETmBGYkT2YTivYPIE5rMUIvO4lI0A4ZgMGZL3cWiR3wnt2LsUcgRlYra41nQGOzpF3HhuQVhnrcuo3XpOPcEPbN0gXIJhhvkhPTt2UxtklqgS1-FY7xWdShyScTNsrFKIP5tyxKnbKHWH7M5SoxDOQA6areYhfP",
      category: ["Sức khỏe tinh thần"]
    },
  };

  const info = postInfoMap[slug] || {
    name: slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
    thumbnail: "https://lh3.googleusercontent.com/aida-public/AB6AXuCIUteIjrMbEZtyr5t7mZYgJk8vWct9HYZYGKSzCH9eg9xqqp1tvvn_F0o322cedCAbLqSqGQOtWgd5QMQMm1418Y00avd9gqaKnVBlyAuT9lj3kfV2yx6i1v2LNx4S-fWHzgrjZ5m3Gu02PD-3Jfeaj3ULqYDoHrEDYBecJ8Z7bhE0Yn2-eRcZWb4upcuBvWsklcWcIKj6V7wtnnoMf_i0Ki1Y-HqpJvJ2SdD3p8aenckf1N8SOwuDKsfcRqv8O5H9HQzzdbUX",
    category: ["Y học thường thức"]
  };

  const title = existingPost?.name || info.name;
  const thumbnail = existingPost?.thumbnail || info.thumbnail;
  const categoryMain = existingPost?.category?.main || info.category;
  const excerpt = existingPost?.excerpt || "Kiến thức y khoa hữu ích giúp bạn và gia đình chủ động bảo vệ sức khỏe hằng ngày.";

  return {
    _id: existingPost?._id || `generated-${slug}`,
    name: title,
    slug: slug,
    thumbnail: thumbnail,
    excerpt: excerpt,
    category: { main: categoryMain, sub: existingPost?.category?.sub || [] },
    publishedDate: existingPost?.publishedDate || new Date().toISOString(),
    author: existingPost?.author || "Bác sĩ MediLink",
    status: PostStatus.Approved,
    isVisible: true,
    postData: `
  <p>
    Chăm sóc sức khỏe chủ động là chìa khóa vàng giúp kéo dài tuổi thọ và nâng cao chất lượng cuộc sống.
    Trong bài viết này, đội ngũ y tế của MediLink sẽ cùng chia sẻ chi tiết về chủ đề <strong>"${title}"</strong>
    với những phân tích khoa học và lời khuyên y khoa giá trị.
  </p>

  <h2>1. Bản chất của vấn đề</h2>

  <p>
    Chủ đề <strong>${title}</strong> hiện đang là mối quan tâm hàng đầu của cộng đồng y khoa và những người có ý thức bảo vệ sức khỏe chủ động.
  </p>

  <div class="my-6 text-center">
    <img
      src="${thumbnail}"
      alt="${title}"
      class="mx-auto border border-neutral-200 rounded-lg"
      style="max-height:420px;width:100%;object-fit:cover;"
    />
    <span class="text-[11px] text-neutral-400 italic mt-2 block">
      Hình ảnh minh họa chuyên sâu y học.
    </span>
  </div>

  <h2>2. Lời khuyên từ Bác sĩ</h2>

  <ul>
    <li>Thăm khám và tầm soát sức khỏe định kỳ 6 tháng một lần.</li>
    <li>Thiết lập chế độ dinh dưỡng lành mạnh nhiều rau xanh và hạn chế chất béo bão hòa.</li>
    <li>Luyện tập thể dục thể thao đều đặn ít nhất 30 phút mỗi ngày.</li>
    <li>Đảm bảo ngủ đủ giấc và giải tỏa áp lực tâm lý.</li>
  </ul>
`
  };
};
