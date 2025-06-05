import { ChevronLeft, ChevronRight, Package, FileText, CreditCard, Calendar, Radio, CheckSquare, Globe } from "lucide-react";
import type { Campaign } from "@shared/schema";

const statusCards = [
  { icon: Package, label: "Generated", color: "blue", status: "generated" },
  { icon: FileText, label: "Negotiation", color: "blue", status: "negotiation" },
  { icon: CreditCard, label: "Payment", color: "blue", status: "payment" },
  { icon: Calendar, label: "Booked", color: "blue", status: "booked" },
  { icon: Radio, label: "Live", color: "blue", status: "live" },
  { icon: CheckSquare, label: "Completed", color: "blue", status: "completed" },
  { icon: Globe, label: "Online", color: "blue", status: "online" },
];

interface CampaignStatsProps {
  campaigns: Campaign[];
}

export function CampaignStats({ campaigns }: CampaignStatsProps) {
  const getStatusCount = (status: string) => {
    return campaigns.filter(campaign => campaign.status === status).length;
  };

  const getColorClasses = (color: string) => {
    return "bg-blue-50 text-mw-blue border border-blue-200";
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Navigation Arrows */}
        <button className="text-mw-blue hover:text-blue-800 p-1 flex-shrink-0">
          <ChevronLeft className="w-4 h-4" />
        </button>
        
        {/* Status Cards */}
        <div className="flex items-center space-x-6 overflow-x-auto">
          {statusCards.map((card) => {
            const Icon = card.icon;
            const count = getStatusCount(card.status);
            
            return (
              <div key={card.status} className="flex flex-col items-center min-w-max">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getColorClasses(card.color)} mb-1`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-text-primary">{count}</div>
                  <div className="text-xs text-text-secondary">{card.label}</div>
                </div>
              </div>
            );
          })}
        </div>
        
        <button className="text-mw-blue hover:text-blue-800 p-1 flex-shrink-0">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
