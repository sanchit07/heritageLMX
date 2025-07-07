import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  ClipboardList, 
  Target, 
  MessageSquare, 
  FileText, 
  Ruler,
  Settings,
  Receipt,
  ChevronRight,
  ChevronDown
} from "lucide-react";
import { useState } from "react";

const navigationItems = [
  { icon: BarChart3, label: "Dashboard", path: "/dashboard" },
  { icon: ClipboardList, label: "Registry", path: "/registry" },
  { 
    icon: Target, 
    label: "Deals", 
    path: "/deals",
    subItems: [
      { label: "Quick Quotation", path: "/deals/quick-quotation" },
      { label: "Plan a Campaign", path: "/deals/plan-campaign" },
      { label: "All Campaigns", path: "/campaigns" }
    ]
  },

  { icon: Ruler, label: "Measure", path: "/measure" },
  { icon: FileText, label: "Content Suite", path: "/content" },
  { icon: Receipt, label: "Invoice", path: "/invoice" },

  { 
    icon: Settings, 
    label: "Configuration", 
    path: "/configure",
    subItems: [
      { label: "Brands", path: "/configure/brands" },
      { label: "Player Mgmt.", path: "/configure/player-mgmt" },
      { label: "SSP Fee", path: "/configure/ssp-fee" },
      { label: "Online Configure", path: "/configure/online-configure" },
      { label: "Selling Terms", path: "/configure/selling-term" },
      { label: "Order Form", path: "/configure/order-form" },
      { label: "Proposal", path: "/configure/proposal" },
      { label: "Terms, conditions", path: "/configure/terms-conditions" }
    ]
  },
];

export function Sidebar() {
  const [location] = useLocation();
  const [expandedItems, setExpandedItems] = useState<string[]>(
    location.startsWith("/configure") ? ["Deals", "Configuration"] : ["Deals"]
  );

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev => 
      prev.includes(label) 
        ? prev.filter(item => item !== label)
        : [...prev, label]
    );
  };

  const isActive = (path: string, subItems?: any[]) => {
    if (location === path) return true;
    if (subItems) {
      return subItems.some(sub => location === sub.path);
    }
    return false;
  };

  return (
    <div className="w-52 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-mw-blue rounded flex items-center justify-center">
            <span className="text-white font-bold text-sm">MW</span>
          </div>
          <span className="text-mw-red font-semibold text-sm">MOVING WALLS</span>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 py-2">
        <div className="space-y-1 px-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isExpanded = expandedItems.includes(item.label);
            const itemIsActive = isActive(item.path, item.subItems);
            
            return (
              <div key={item.label}>
                <div className="flex items-center">
                  {hasSubItems ? (
                    <button
                      onClick={() => toggleExpanded(item.label)}
                      className="flex-1 flex items-center px-3 py-2 text-sm rounded-md cursor-pointer transition-colors text-gray-600 hover:bg-gray-50"
                    >
                      <Icon className="w-4 h-4 mr-3" />
                      <span className="flex-1">{item.label}</span>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  ) : (
                    <Link href={item.path} className="flex-1">
                      <div
                        className={`flex items-center px-3 py-2 text-sm rounded-md cursor-pointer transition-colors ${
                          itemIsActive
                            ? "bg-mw-red text-white"
                            : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <Icon className="w-4 h-4 mr-3" />
                        <span className="flex-1">{item.label}</span>
                      </div>
                    </Link>
                  )}
                </div>
                
                {/* Sub Items */}
                {hasSubItems && isExpanded && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.subItems?.map((subItem) => (
                      <Link key={subItem.path} href={subItem.path}>
                        <div
                          className={`flex items-center px-3 py-2 text-sm rounded-md cursor-pointer transition-colors ${
                            location === subItem.path
                              ? "bg-mw-red text-white"
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          <ChevronRight className="w-3 h-3 mr-2" />
                          {subItem.label}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
