"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { HiSearch, HiX } from "react-icons/hi";

// const tabs = [
//   { key: "buy", label: "Mua" },
//   { key: "rent", label: "Thuê" },
//   { key: "sell", label: "Bán" },
//   { key: "pre-approval", label: "Vay mua nhà" },
//   { key: "just-sold", label: "Vừa bán" },
//   { key: "home-value", label: "Định giá" },
// ];

const suggestions: Record<string, string> = {
  buy: "Nhập tỉnh thành, quận/huyện, tên dự án...",
  rent: "Nhập khu vực bạn muốn thuê...",
  sell: "Nhập địa chỉ BĐS cần bán...",
  "pre-approval": "Nhập khu vực muốn vay mua nhà...",
  "just-sold": "Nhập khu vực vừa bán...",
  "home-value": "Nhập địa chỉ BĐS cần định giá...",
};

const HeroClient = () => {
  const [activeTab, setActiveTab] = useState("buy");
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    const params = new URLSearchParams();
    params.set("q", searchQuery);
    if (activeTab === "buy") params.set("transactionType", "Bán");
    if (activeTab === "rent") params.set("transactionType", "Cho thuê");
    router.push(`/property?${params.toString()}`);
  };

  return (
    <section className="relative w-full h-[90vh] min-h-[600px] max-h-[600px] md:max-h-[900px] overflow-hidden bg-charcoal-900">
      {/* Background */}

      <img
        src="/imgs/home/b-desktop.jpg"
        alt="Bất động sản sổ đỏ"
        className="hidden md:block absolute inset-0 w-full h-full object-cover"
      />
      <img
        src="/imgs/home/b-mobile.jpg"
        alt="Bất động sản sổ đỏ"
        className="block md:hidden absolute inset-0 w-full max-h-[90vh] object-cover object-center"
      />
      {/* Lớp phủ tối rất nhẹ - giữ banner hiện rõ, chỉ tối nhẹ ở dưới để chữ dễ đọc */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/40" />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center pt-20 md:justify-center px-4">
        {/* Headings */}
        <div className="text-center mb-8">
          <p className="text-white text-xl md:text-2xl font-bold mb-3 drop-shadow-md">
            #1 Cộng đồng bất động sản sổ đỏ uy tín
          </p>
          <h1 className="text-white text-3xl md:text-5xl lg:text-6xl font-bold leading-tight drop-shadow-lg">
            Môi giới bất động sản sổ đỏ
          </h1>
        </div>
        {/* Search Bar */}
        <div
          className="
            w-full max-w-3xl bg-white rounded-full shadow-2xl flex items-center pl-6 pr-2 py-2
            md:mx-0 
            mx-auto mt-4 mb-6
            md:mt-0 md:mb-0
            relative
          "
          style={{
            // Push it up on mobile
            top: "0",
          }}
        >
          <input
            type="text"
            placeholder={suggestions[activeTab]}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="
              flex-1 bg-transparent text-charcoal-800 text-lg md:text-xl placeholder:text-neutral-400 py-2
            "
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="p-2 text-neutral-400 hover:text-charcoal-700 transition-colors shrink-0"
              aria-label="Xóa"
            >
              <HiX className="text-lg" />
            </button>
          )}
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-full px-6 py-3 transition-colors shrink-0"
          >
            <span className="hidden md:block">Tìm kiếm</span>
            <svg
              data-testid="icon-ai-search"
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "1em",
                height: "1em",
                fontSize: "24px",
                color: "inherit",
                fill: "currentcolor",
              }}
            >
              <path
                fillRule="evenodd"
                d="m17.998 11.181-.243.445c-.759 1.387-2.751 1.387-3.51 0l-.75-1.371-1.37-.75c-1.388-.759-1.388-2.751 0-3.51l1.37-.75.75-1.37c.759-1.388 2.751-1.388 3.51 0l.75 1.37 1.37.75c1.388.759 1.388 2.75.001 3.51l-1.371.75zM16 4.834l-.459.839-.572 1.046-1.885 1.031 1.885 1.031L16 10.666l1.031-1.885 1.885-1.03-1.885-1.032z"
              ></path>
              <path d="M11 18a7 7 0 0 0 6.046-3.47 3.94 3.94 0 0 0 2.463-1.944l.46-.842a8.96 8.96 0 0 1-1.937 4.874l3.675 3.675a1 1 0 0 1-1.414 1.414l-3.675-3.675A9 9 0 1 1 12.97 2.217q-.27.313-.48.698l-.47.857-.457.25A7 7 0 1 0 11 18m9.125-15.486a.4.4 0 0 1 .75 0l.101.273a.4.4 0 0 0 .237.237l.273.1a.4.4 0 0 1 0 .751l-.273.101a.4.4 0 0 0-.237.237l-.1.273a.4.4 0 0 1-.751 0l-.101-.273a.4.4 0 0 0-.237-.237l-.273-.1a.4.4 0 0 1 0-.751l.273-.101a.4.4 0 0 0 .237-.237l.1-.273Z"></path>
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroClient;
