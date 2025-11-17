import { Header } from "@/components/header";
import { DashboardClient } from "@/components/dashboard-client";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <DashboardClient />
    </div>
  );
}
