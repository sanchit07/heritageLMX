import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  ChartLine, 
  ClipboardList, 
  Link as LinkIcon, 
  Handshake, 
  FileText, 
  Settings 
} from "lucide-react";

const navigationItems = [
  { icon: ChartLine, label: "Dashboard", path: "/dashboard" },
  { icon: ClipboardList, label: "Registry", path: "/registry" },
  { icon: LinkIcon, label: "Connect", path: "/connect" },
  { icon: Handshake, label: "Deals", path: "/deals" },
  { icon: FileText, label: "Content", path: "/content" },
  { icon: Settings, label: "Manage DSP", path: "/manage-dsp" },
  { icon: FileText, label: "All Campaigns", path: "/campaigns" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-60 bg-white border-r border-slate-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-200">
        <div className="text-lmx-red text-2xl font-bold">LMX</div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 py-4">
        <div className="space-y-1 px-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path || (item.path === "/campaigns" && location === "/");
            
            return (
              <Link key={item.path} href={item.path}>
                <div
                  className={`flex items-center px-3 py-2 text-sm rounded-md cursor-pointer transition-colors ${
                    isActive
                      ? "bg-lmx-blue text-white"
                      : "text-text-secondary hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
