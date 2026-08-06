"use client";

import { useMemo, useState } from "react";
import { CaretDown, Check, Info } from "@phosphor-icons/react";
import ToolShell from "./ToolShell";

const formatVnd = (value: number) => `${Math.round(value).toLocaleString("vi-VN")} đ`;
const formatInput = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits).toLocaleString("vi-VN") : "";
};
const parseInput = (value: string) => Number(value.replace(/\D/g, "")) || 0;

const QUAN_HE = [
  { value: "khong", label: "Không thuộc diện thân nhân" },
  { value: "vo-chong", label: "Vợ chồng" },
  { value: "cha-me-con", label: "Cha mẹ và con" },
  { value: "ong-ba-chau", label: "Ông bà và cháu" },
  { value: "anh-chi-em", label: "Anh, chị, em ruột" },
];

const FAQS = [
  ["Công cụ đang áp dụng mức thuế nào?", "Mua bán áp dụng TNCN 2% giá tính thuế. Thừa kế, quà tặng áp dụng 10% phần giá trị vượt 20 triệu đồng. Lệ phí trước bạ là 0,5% nếu không thuộc diện miễn."],
  ["Giá UBND được dùng ra sao?", "Công cụ so sánh giá ghi trên hợp đồng với giá UBND nhân diện tích và dùng mức cao hơn để ước tính."],
  ["Khi nào chuyển nhượng nhà duy nhất được miễn thuế?", "Công cụ chỉ đánh dấu miễn TNCN khi người dùng xác nhận có duy nhất một nhà/đất, chuyển nhượng toàn bộ và đã sở hữu tối thiểu 183 ngày."],
  ["Lệ phí trước bạ do ai nộp?", "Thông thường bên nhận chuyển nhượng kê khai và nộp lệ phí trước bạ, trừ trường hợp các bên có thỏa thuận khác phù hợp pháp luật."],
  ["Kết quả có thay thế thông báo của cơ quan thuế không?", "Không. Đây là số liệu ước tính; nghĩa vụ thực tế phụ thuộc hồ sơ, bảng giá đất và quyết định của cơ quan có thẩm quyền."],
];

const TinhThueBdsTool = () => {
  const [giaHopDong, setGiaHopDong] = useState("3.000.000.000");
  const [dienTich, setDienTich] = useState("50");
  const [giaUbnd, setGiaUbnd] = useState("50.000.000");
  const [quanHe, setQuanHe] = useState("khong");
  const [loai, setLoai] = useState("ban");
  const [nhaDuyNhat, setNhaDuyNhat] = useState(false);
  const [chuyenToanBo, setChuyenToanBo] = useState(false);
  const [cuTru, setCuTru] = useState(true);
  const [soNgaySoHuu, setSoNgaySoHuu] = useState("365");

  const ketQua = useMemo(() => {
    const hopDong = parseInput(giaHopDong);
    const dienTichSo = Number(dienTich) || 0;
    const giaNhaNuoc = parseInput(giaUbnd) * dienTichSo;
    const giaTinhThue = Math.max(hopDong, giaNhaNuoc);
    const thanNhan = quanHe !== "khong";
    const isMuaBan = loai === "ban";
    const mienNhaDuyNhat = isMuaBan && nhaDuyNhat && chuyenToanBo && cuTru && Number(soNgaySoHuu) >= 183;
    const mienTncn = thanNhan || mienNhaDuyNhat;
    const mienLptb = thanNhan && !isMuaBan;
    const thuNhapTinhThue = isMuaBan ? giaTinhThue : Math.max(giaTinhThue - 20_000_000, 0);
    const tncn = mienTncn ? 0 : thuNhapTinhThue * (isMuaBan ? 0.02 : 0.1);
    const lptb = mienLptb ? 0 : giaTinhThue * 0.005;
    return { giaTinhThue, thuNhapTinhThue, tncn, lptb, tong: tncn + lptb, mienTncn, mienLptb, dienTichSo, isMuaBan };
  }, [giaHopDong, dienTich, giaUbnd, quanHe, loai, nhaDuyNhat, chuyenToanBo, cuTru, soNgaySoHuu]);

  const checkbox = (checked: boolean, setChecked: (value: boolean) => void, label: string) => (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-neutral-700">
      <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded ${checked ? "border border-[#15803D] bg-[#15803D] text-white" : "border border-neutral-400 bg-white"}`}>
        {checked && <Check size={12} weight="bold" />}
      </span>
      <input className="sr-only" type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
      {label}
    </label>
  );

  return (
    <ToolShell nhan="Tiện ích" tieuDe="Tính thuế" tieuDeNhan="bất động sản" moTa="Ước tính thuế thu nhập cá nhân và lệ phí trước bạ khi chuyển nhượng nhà đất" variant="warm" wide>
      <div className="grid overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-soft-lg lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,.92fr)]">
        <section className="border-b border-neutral-200 bg-[#fffaf1] p-6 md:p-8 lg:border-b-0 lg:border-r">
          <h2 className="mb-6 border-b border-[#eadfce] pb-4 text-xl font-bold text-charcoal-900">Nhập thông tin</h2>
          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <Field label="Giá hợp đồng (VNĐ)" value={giaHopDong} onChange={(v) => setGiaHopDong(formatInput(v))} hint={`${giaHopDong || 0} đ`} />
            <Field label="Diện tích (m²)" value={dienTich} onChange={setDienTich} type="number" hint={`${dienTich || 0} m²`} />
            <Field label="Giá UBND (VNĐ/m²)" value={giaUbnd} onChange={(v) => setGiaUbnd(formatInput(v))} hint={`${giaUbnd || 0} đ/m²`} />
            <SelectField label="Mối quan hệ" value={quanHe} onChange={setQuanHe} options={QUAN_HE} />
            <SelectField label="Loại chuyển nhượng" value={loai} onChange={setLoai} options={[{ value: "ban", label: "Mua bán" }, { value: "tang", label: "Tặng cho" }, { value: "thua-ke", label: "Thừa kế" }]} />
            <Field label="Số ngày sở hữu" value={soNgaySoHuu} onChange={setSoNgaySoHuu} type="number" hint={`${soNgaySoHuu || 0} ngày`} />
          </div>
          <div className="mt-6 grid gap-3 border-t border-neutral-200 pt-5 sm:grid-cols-2">
            {checkbox(nhaDuyNhat, setNhaDuyNhat, "Đây là nhà, đất ở duy nhất")}
            {checkbox(chuyenToanBo, setChuyenToanBo, "Chuyển nhượng toàn bộ BĐS")}
            {checkbox(cuTru, setCuTru, "Cá nhân cư trú tại Việt Nam")}
          </div>
        </section>

        <section className="bg-white p-6 md:p-8 lg:sticky lg:top-24">
          <p className="text-xs font-bold uppercase text-neutral-400">Tổng thuế phí ước tính</p>
          <p className="mt-3 break-words text-4xl font-extrabold leading-none text-charcoal-900 md:text-5xl">{formatVnd(ketQua.tong)}</p>
          <p className="mt-3 text-sm text-neutral-500">Tổng TNCN và lệ phí trước bạ</p>
          <div className="mt-8 grid grid-cols-3 gap-2">
            <Metric label={`TNCN (${ketQua.isMuaBan ? "2%" : "10%"})`} value={formatVnd(ketQua.tncn)} note={ketQua.mienTncn ? "Được miễn" : undefined} />
            <Metric label="LPTB (0,5%)" value={formatVnd(ketQua.lptb)} note={ketQua.mienLptb ? "Được miễn" : undefined} />
            <Metric label="Tỷ lệ" value={ketQua.giaTinhThue ? `${((ketQua.tong / ketQua.giaTinhThue) * 100).toFixed(2)}%` : "0%"} />
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-lg border border-neutral-200 bg-white p-6 shadow-soft-lg md:p-8">
        <h2 className="mb-5 text-xl font-bold text-charcoal-900">Cơ sở tính thuế</h2>
        <div className="space-y-3">
          <TaxRow label="Giá tính thuế" value={formatVnd(ketQua.giaTinhThue)} description="Mức cao hơn giữa giá hợp đồng và giá UBND × diện tích" />
          {!ketQua.isMuaBan && <TaxRow label="Thu nhập tính thuế" value={formatVnd(ketQua.thuNhapTinhThue)} description="Phần giá trị thừa kế, quà tặng vượt 20 triệu đồng" />}
          <TaxRow label={`Thuế TNCN (${ketQua.isMuaBan ? "2%" : "10%"})`} value={formatVnd(ketQua.tncn)} description={ketQua.mienTncn ? "Đang áp dụng điều kiện miễn đã khai báo" : ketQua.isMuaBan ? "Giá tính thuế × 2%" : "(Giá trị BĐS - 20 triệu đồng) × 10%"} />
          <TaxRow label="Lệ phí trước bạ (0,5%)" value={formatVnd(ketQua.lptb)} description={ketQua.mienLptb ? "Đang áp dụng miễn theo quan hệ thân nhân" : "Giá tính thuế × 0,5%"} />
        </div>
      </section>

      <section className="mt-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-soft-lg md:p-8">
        <h2 className="mb-5 text-xl font-bold text-charcoal-900">Tổng hợp thuế</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Summary label="Giá BĐS tính thuế" value={formatVnd(ketQua.giaTinhThue)} />
          <Summary label="Diện tích" value={`${ketQua.dienTichSo.toLocaleString("vi-VN")} m²`} />
          <Summary label="TNCN + LPTB" value={formatVnd(ketQua.tong)} />
          <Summary label="Tỷ lệ thuế phí" value={ketQua.giaTinhThue ? `${((ketQua.tong / ketQua.giaTinhThue) * 100).toFixed(3)}%` : "0%"} accent />
        </div>
      </section>

      <section className="mt-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-soft-lg md:p-8">
        <h2 className="mb-5 text-xl font-bold text-charcoal-900">Công thức tính</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["01", "Tính giá tính thuế", "So sánh giá hợp đồng và giá UBND"],
            ["02", "Kiểm tra miễn TNCN", "Thân nhân hoặc nhà, đất duy nhất"],
            ["03", ketQua.isMuaBan ? "TNCN 2%" : "TNCN 10%", ketQua.isMuaBan ? "Tính trên giá chuyển nhượng" : "Tính trên phần vượt 20 triệu đồng"],
            ["04", "LPTB 0,5%", "Tính cho bên nhận chuyển nhượng"],
            ["05", "Tổng cộng", "TNCN cộng lệ phí trước bạ"],
          ].map(([step, title, text]) => (
            <div key={step} className="min-h-36 rounded-lg border border-neutral-200 bg-[#fffaf1] p-4">
              <strong className="text-3xl text-[#c9a84c]">{step}</strong>
              <h3 className="mt-3 text-xs font-bold uppercase text-charcoal-900">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-neutral-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-soft-lg md:p-8">
        <h2 className="mb-5 text-xl font-bold text-charcoal-900">Câu hỏi thường gặp</h2>
        <div className="space-y-3">
          {FAQS.map(([question, answer]) => (
            <details key={question} className="group rounded-lg border border-neutral-200 bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-sm font-bold text-charcoal-900">
                {question}<CaretDown className="shrink-0 text-[#c9a84c] transition-transform group-open:rotate-180" size={16} />
              </summary>
              <p className="border-t border-neutral-200 px-4 py-4 text-sm leading-6 text-neutral-600">{answer}</p>
            </details>
          ))}
        </div>
        <div className="mt-5 flex gap-2 text-xs leading-5 text-neutral-500"><Info className="mt-0.5 shrink-0" size={16} /><p>Kết quả chỉ mang tính tham khảo và không thay thế thông báo của cơ quan thuế.</p></div>
      </section>

      <aside className="mt-6 border-2 border-charcoal-900 bg-[#ffd447] p-6 text-charcoal-900 shadow-[4px_4px_0_#1a1a2e] md:p-8">
        <div className="flex items-center gap-2.5">
          <Info size={19} weight="fill" />
          <h2 className="text-sm font-extrabold uppercase md:text-base">Không phải lời khuyên tài chính</h2>
        </div>
        <p className="mt-5 text-sm leading-7 md:text-base">
          Cách tính theo NĐ 175/2025/NĐ-CP. Kết quả mang tính tham khảo. Các trường hợp đặc biệt
          hoặc quốc tế có thể khác. Tham khảo cơ quan thuế địa phương + luật sư cho chính xác
          100%.
        </p>
        <div className="mt-5 border-t border-charcoal-900 pt-4">
          <p className="text-sm font-bold">Cơ sở:</p>
          <p className="mt-2 text-sm font-semibold italic leading-6">
            Luật TNCN Điều 14 + NĐ 175/2025/NĐ-CP + NĐ 10/2022 Điều 10.10 + TT
            111/2013/TT-BTC Điều 3.
          </p>
        </div>
      </aside>
    </ToolShell>
  );
};

const Field = ({ label, value, onChange, hint, type = "text" }: { label: string; value: string; onChange: (value: string) => void; hint?: string; type?: string }) => (
  <label className="block"><span className="mb-1.5 block text-xs font-bold text-charcoal-900">{label}</span><input className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-charcoal-900 outline-none transition focus:border-[#c9a84c] focus:ring-2 focus:ring-[#c9a84c]/20" type={type} min={type === "number" ? 0 : undefined} value={value} onChange={(e) => onChange(e.target.value)} /><span className="mt-1 block text-[11px] text-neutral-400">{hint}</span></label>
);

const SelectField = ({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) => (
  <label className="block"><span className="mb-1.5 block text-xs font-bold text-charcoal-900">{label}</span><select className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-charcoal-900 outline-none focus:border-[#c9a84c] focus:ring-2 focus:ring-[#c9a84c]/20" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
);

const Metric = ({ label, value, note }: { label: string; value: string; note?: string }) => <div className="min-w-0 rounded-lg border border-neutral-200 bg-[#fffaf1] p-3"><p className="text-[10px] font-bold uppercase text-neutral-400">{label}</p><p className="mt-2 break-words text-sm font-bold text-charcoal-900">{value}</p>{note && <p className="mt-1 text-[10px] text-[#15803D]">{note}</p>}</div>;
const TaxRow = ({ label, value, description }: { label: string; value: string; description: string }) => <div className="grid gap-2 rounded-lg border border-neutral-200 bg-[#fffaf1] p-4 sm:grid-cols-[160px_1fr_1.3fr] sm:items-center"><strong className="text-xs uppercase">{label}</strong><strong className="text-lg text-[#15803D]">{value}</strong><p className="text-xs text-neutral-500">{description}</p></div>;
const Summary = ({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) => <div className={`rounded-lg border p-5 text-center ${accent ? "border-[#c9a84c]/40 bg-[#fffaf1]" : "border-neutral-200 bg-white"}`}><p className="text-[10px] font-bold uppercase text-neutral-500">{label}</p><p className={`mt-2 text-xl font-extrabold ${accent ? "text-[#a87c38]" : "text-charcoal-900"}`}>{value}</p></div>;

export default TinhThueBdsTool;
