import { FileCheck2 } from "lucide-react";
import Link from "next/link";

export default function Header() {
  return (
    <header className="py-6 px-4 md:px-6 border-b bg-card shadow-sm">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <FileCheck2 className="h-8 w-8 text-primary transition-transform group-hover:scale-110" />
            <div>
              <h1 className="text-3xl font-headline font-bold text-foreground tracking-tighter">
                ReportRefine
              </h1>
              <p className="text-sm text-muted-foreground hidden md:block">
                AI-Powered Proofreading for Student Reports
              </p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
