import { Calendar } from "lucide-react";
import { GoogleAuthButton } from "./google-auth-button";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-6 py-5 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-600 p-2">
              <Calendar className="h-6 w-6 text-white" strokeWidth={2.5} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Syllaboard
            </h1>
          </div>
          <GoogleAuthButton />
        </div>
      </div>
    </header>
  );
}
