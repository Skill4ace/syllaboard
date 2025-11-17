import { Header } from "@/components/header";
import { SyllaboardClient } from "@/components/syllaboard-client";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <SyllaboardClient />
    </div>
  );
}
