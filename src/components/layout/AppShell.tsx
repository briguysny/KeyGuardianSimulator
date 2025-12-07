"use client";

import { ReactNode } from "react";
import { SidebarNav } from "./SidebarNav";
import { TopBar } from "./TopBar";
import { useUIStore } from "@/store/uiStore";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);

  return (
    <div className="flex h-screen bg-gray-50">
      <SidebarNav />
      <div className={`flex-1 flex flex-col transition-all ${sidebarOpen ? "ml-64" : "ml-0"}`}>
        <TopBar />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}

