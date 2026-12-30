import { Zap } from "lucide-react";
import Link from "next/link";

export function Navbar() {
  return (
    <header className="h-16 shrink-0 flex items-center justify-between gap-4 px-4 md:px-6 border-b border-white/10 bg-black/40 backdrop-blur-md z-50">
      <div className="flex items-center gap-2 text-white">
        <Zap className="w-6 h-6 text-blue-500 fill-blue-500" />
        <span className="font-bold text-xl tracking-tight">VoltForge</span>
      </div>

      <nav className="flex items-center gap-4 md:gap-6">
        <Link href="/" className="text-sm font-medium text-white/80 hover:text-white transition-colors">
          Configurator
        </Link>
        <Link href="/builds" className="text-sm font-medium text-white/80 hover:text-white transition-colors">
          My Builds
        </Link>
      </nav>
    </header>
  );
}
