import Link from "next/link";

interface ToolShellProps {
  nhan: string;
  tieuDe: string;
  tieuDeNhan?: string;
  moTa: string;
  children: React.ReactNode;
  variant?: "default" | "warm";
  wide?: boolean;
}

const ToolShell = ({
  nhan,
  tieuDe,
  tieuDeNhan,
  moTa,
  children,
  variant = "warm",
  wide = false,
}: ToolShellProps) => (
  <div className={`w-full ${variant === "warm" ? "bg-cream-gradient" : ""}`}>
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-2 text-[#15803D] text-xs font-bold uppercase tracking-widest mb-3">
          <span className="w-6 h-px bg-[#15803D]" />
          {nhan}
          <span className="w-6 h-px bg-[#15803D]" />
        </span>
        <h1 className="mb-4 text-2xl font-bold uppercase leading-tight text-charcoal-900 sm:text-3xl md:text-4xl lg:text-5xl">
          {tieuDe}
          {tieuDeNhan && <span className="text-[#c9a84c]"> {tieuDeNhan}</span>}
        </h1>
        <p className="text-sm md:text-base text-neutral-500 mt-2 mx-auto max-w-2xl">{moTa}</p>
      </div>

      <div className={`${wide ? "max-w-6xl" : "max-w-3xl"} mx-auto`}>{children}</div>

    </div>
  </div>
);

export default ToolShell;
