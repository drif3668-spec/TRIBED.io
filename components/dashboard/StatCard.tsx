import type { LucideIcon } from "lucide-react";

export function StatCard({ label, value, icon: Icon, tone = "green" }: { label: string; value: string; icon: LucideIcon; tone?: "green" | "red" | "white" }) {
  const color = tone === "red" ? "text-danger" : tone === "white" ? "text-white" : "text-neon";
  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-white/52">{label}</p>
          <p className={`mt-2 text-2xl font-black ${color}`}>{value}</p>
        </div>
        <div className="grid size-11 place-items-center rounded-lg border border-white/10 bg-white/[0.04]">
          <Icon className={color} size={21} />
        </div>
      </div>
    </div>
  );
}
