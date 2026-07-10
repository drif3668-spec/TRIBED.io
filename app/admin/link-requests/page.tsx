import { AppShell } from "@/components/dashboard/AppShell";

export default function AdminLinkRequestsPage() {
  return <AppShell title="طلبات الربط" mode="admin"><div className="glass rounded-xl p-6 text-white/65">طلبات ربط MT4 وMT5 بانتظار الموافقة أو الرفض.</div></AppShell>;
}
