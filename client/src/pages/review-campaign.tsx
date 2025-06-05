import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Bell, User, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import type { Campaign } from "@shared/schema";

export default function ReviewCampaignPage() {
  const [, setLocation] = useLocation();

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const campaign = campaigns?.[0];

  if (!campaign) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setLocation("/campaigns")}
                className="text-gray-400 hover:text-gray-600"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <div className="text-sm text-gray-500">PREMIUM FAST</div>
                <div className="text-mw-red text-xl font-semibold">PROPOSAL</div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
              <div className="text-xs text-gray-500">Powered by Translate</div>
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">1</div>
              </div>
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Campaign Info Box */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Campaign:</span>
                <div className="font-medium">{campaign.name}</div>
              </div>
              <div>
                <span className="text-gray-500">Client:</span>
                <div className="font-medium">{campaign.client}</div>
              </div>
              <div>
                <span className="text-gray-500">Period:</span>
                <div className="font-medium">{campaign.startDate} - {campaign.endDate}</div>
              </div>
              <div>
                <span className="text-gray-500">Budget:</span>
                <div className="font-medium">$50,000</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          {/* Main Action Buttons */}
          <div className="flex justify-center space-x-4 mb-4">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-medium">
              Sync to SF
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-medium">
              Reject
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-medium">
              Reserve
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-medium">
              Book
            </Button>
            <Button 
              onClick={() => setLocation("/negotiation")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-medium"
            >
              Negotiation
            </Button>
          </div>
          
          {/* Secondary Buttons */}
          <div className="flex justify-end space-x-4">
            <div className="flex items-center text-gray-500 text-sm">
              <span className="mr-2">🔄</span>
              <span className="text-red-400">Deal History</span>
            </div>
            <Button variant="outline" className="border-red-300 text-red-500 hover:bg-red-50 px-6 py-2 rounded-full">
              Edit
            </Button>
            <Button variant="outline" className="border-gray-300 text-gray-600 hover:bg-gray-50 px-6 py-2 rounded-full">
              Download
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-white px-6 py-6 overflow-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Section 1: New Tradition Header */}
            <div className="relative bg-black rounded-lg overflow-hidden h-80">
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent z-10"></div>
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'%3E%3Crect width='800' height='400' fill='%23222'/%3E%3Ctext x='50' y='200' fill='%2300ff88' font-family='Arial, sans-serif' font-size='48' font-weight='bold'%3ENEW%3C/text%3E%3Ctext x='50' y='250' fill='white' font-family='Arial, sans-serif' font-size='48' font-weight='bold'%3ETRADITION%3C/text%3E%3Crect x='600' y='100' width='150' height='200' fill='%230088ff' rx='10'/%3E%3C/svg%3E")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}>
              </div>
              <div className="relative z-20 p-8 h-full flex items-center">
                <div>
                  <h1 className="text-6xl font-bold">
                    <span className="text-green-400">NEW</span>
                  </h1>
                  <h1 className="text-6xl font-bold text-white -mt-2">TRADITION</h1>
                </div>
              </div>
            </div>

            {/* Section 2: New York Header */}
            <div className="relative bg-gray-800 rounded-lg overflow-hidden h-80">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'%3E%3Crect width='800' height='400' fill='%23333'/%3E%3Ctext x='50' y='200' fill='white' font-family='Arial, sans-serif' font-size='48' font-weight='bold'%3ENEW YORK%3C/text%3E%3Ctext x='50' y='250' fill='%2300aaff' font-family='Arial, sans-serif' font-size='24'%3ENEW YORK%3C/text%3E%3C/svg%3E")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}>
              </div>
              <div className="relative z-20 p-8 h-full flex items-center">
                <div>
                  <h2 className="text-5xl font-bold text-white">NEW YORK</h2>
                  <p className="text-blue-400 text-xl mt-2">NEW YORK</p>
                </div>
              </div>
            </div>

            {/* Section 3: Image Grid */}
            <div className="grid grid-cols-2 gap-6 h-80">
              <div className="relative bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg overflow-hidden">
                <div className="absolute inset-0" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 320'%3E%3Crect width='400' height='320' fill='url(%23grad1)'/%3E%3Cdefs%3E%3ClinearGradient id='grad1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%2300aaff;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23aa00ff;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Ctext x='50' y='160' fill='%2300ff88' font-family='Arial, sans-serif' font-size='36' font-weight='bold'%3ENEW YORK%3C/text%3E%3C/svg%3E")`,
                  backgroundSize: 'cover'
                }}>
                </div>
                <div className="relative z-10 p-6 h-full flex items-center">
                  <h3 className="text-4xl font-bold text-green-400">NEW YORK</h3>
                </div>
              </div>
              
              <div className="bg-gray-100 rounded-lg p-6 flex items-center justify-center">
                <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center">
                  <span className="text-gray-500">Map Visualization</span>
                </div>
              </div>
            </div>

            {/* Section 4: Statistics */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="grid grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-400">$1070</div>
                  <div className="text-sm text-gray-500 mt-2">DIGITAL VALUE</div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">QUICK FACTS</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Impressions</span>
                      <span className="font-medium">120K</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Reach</span>
                      <span className="font-medium">480K</span>
                    </div>
                  </div>
                </div>
                <div className="bg-blue-600 text-white p-4 rounded">
                  <div className="text-center">
                    <div className="text-2xl font-bold">15</div>
                    <div className="text-sm">SCREENS</div>
                  </div>
                </div>
                <div className="bg-gray-100 p-4 rounded flex items-center justify-center">
                  <span className="text-gray-500">Additional Content</span>
                </div>
              </div>
            </div>

            {/* Section 5: Street View */}
            <div className="relative bg-yellow-400 rounded-lg overflow-hidden h-64">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 256'%3E%3Crect width='800' height='256' fill='%23ffaa00'/%3E%3Crect x='100' y='50' width='600' height='156' fill='%23333' rx='10'/%3E%3Ctext x='120' y='140' fill='white' font-family='Arial, sans-serif' font-size='24'%3EStreet View Content%3C/text%3E%3C/svg%3E")`,
                backgroundSize: 'cover'
              }}>
              </div>
            </div>

            {/* Section 6: Contact Section */}
            <div className="bg-black text-white rounded-lg p-8 text-center">
              <h3 className="text-3xl font-bold mb-4">LIKE WHAT YOU SEE?</h3>
              <h4 className="text-2xl font-bold mb-6">LET'S TALK!</h4>
              
              <div className="bg-white text-black inline-block p-4 rounded-lg">
                <div className="text-xl font-bold">
                  <span className="text-green-400">NEW</span>
                  <br />
                  <span>TRADITION</span>
                </div>
              </div>
              
              <div className="mt-6 text-right">
                <div className="text-4xl font-bold">THANK</div>
                <div className="text-4xl font-bold">YOU!</div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}