import { Header } from "@/components/header";
import { CalendarClient } from "@/components/calendar-client";

export default function CalendarPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <CalendarClient />
    </div>
  );
}
