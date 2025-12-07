"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/store/uiStore";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/seed-lab", label: "Seed Lab" },
  { href: "/device-lab", label: "Device Lab" },
  { href: "/wallet-lab", label: "Wallet Lab" },
  { href: "/backup-lab", label: "Backup Lab" },
  { href: "/recovery-lab", label: "Recovery Lab" },
  { href: "/scenarios", label: "Scenarios" },
];

export function SidebarNav() {
  const pathname = usePathname();
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);

  if (!sidebarOpen) return null;

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white p-4 z-10">
      <div className="mb-6">
        <h1 className="text-xl font-bold">Key Guardian</h1>
        <p className="text-sm text-gray-400">Bitcoin Cold Storage Simulator</p>
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-4 py-2 rounded ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

