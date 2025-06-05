import { ChevronLeft, ChevronRight, Megaphone, FileText, CreditCard, Calendar, Radio, Pause, Archive } from "lucide-react";
import type { Campaign } from "@shared/schema";

const statusCards = [
  { icon: Megaphone, label: "Advertised", color: "blue", status: "advertised" },
  { icon: FileText, label: "Application", color: "green", status: "application" },
  { icon: CreditCard, label: "Payment", color: "orange", status: "payment" },
  { icon: Calendar, label: "Booked", color: "purple", status: "booked" },
  { icon: Radio, label: "Live", color: "red", status: "live" },
  { icon: Pause, label: "Suspended", color: "yellow", status: "suspended" },
  { icon: Archive, label: "Archive", color: "gray", status: "archived" },
];

interface CampaignStatsProps {
  campaigns: Campaign[];
}

export function CampaignStats({ campaigns }: CampaignStatsProps) {
  const getStatusCount = (status: string) => {
    return campaigns.filter(campaign => campaign.status === status).length;
  };

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: "bg-blue-100 text-blue-600",
      green: "bg-green-100 text-green-600",
      orange: "bg-orange-100 text-orange-600",
      purple: "bg-purple-100 text-purple-600",
      red: "bg-red-100 text-red-600",
      yellow: "bg-yellow-100 text-yellow-600",
      gray: "bg-gray-100 text-gray-600",
    };
    return colorMap[color as keyof typeof colorMap] || "bg-gray-100 text-gray-600";
  };

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center space-x-6 overflow-x-auto">
        {/* Navigation Arrows */}
        <button className="text-lmx-blue hover:text-blue-800 p-1 flex-shrink-0">
          <ChevronLeft className="w-4 h-4" />
        </button>
        
        {/* Status Cards */}
        {statusCards.map((card) => {
          const Icon = card.icon;
          const count = getStatusCount(card.status);
          
          return (
            <div key={card.status} className="flex items-center space-x-2 min-w-max">
              <div className={`w-8 h-8 rounded-md flex items-center justify-center ${getColorClasses(card.color)}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-semibold text-text-primary">{count}</div>
                <div className="text-xs text-text-secondary">{card.label}</div>
              </div>
            </div>
          );
        })}
        
        <button className="text-lmx-blue hover:text-blue-800 p-1 flex-shrink-0">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
