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
  selectedStatus?: string;
  onStatusSelect?: (status: string) => void;
}

export function CampaignStats({ campaigns, selectedStatus = "generated", onStatusSelect }: CampaignStatsProps) {
  const getStatusCount = (status: string) => {
    return campaigns.filter(campaign => campaign.status === status).length;
  };

  const getColorClasses = (status: string, isSelected: boolean) => {
    if (isSelected) {
      return "bg-mw-blue text-white border border-mw-blue";
    }
    return "bg-blue-50 text-mw-blue border border-blue-200 hover:bg-blue-100";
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
            
            const isSelected = selectedStatus === card.status;
            
            return (
              <button 
                key={card.status} 
                onClick={() => onStatusSelect?.(card.status)}
                className={`flex items-center space-x-3 min-w-max p-2 rounded-lg transition-colors ${
                  isSelected ? 'bg-mw-blue bg-opacity-10' : 'hover:bg-gray-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getColorClasses(card.status, isSelected)}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className={`text-lg font-bold ${isSelected ? 'text-mw-blue' : 'text-text-primary'}`}>
                    {count}
                  </div>
                  <div className={`text-xs ${isSelected ? 'text-mw-blue' : 'text-text-secondary'}`}>
                    {card.label}
                  </div>
                </div>
              </button>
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
