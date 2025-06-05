import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, Send, Plus, Settings, HelpCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function NegotiationPage() {
  const [, setLocation] = useLocation();
  const [chatMessage, setChatMessage] = useState("");

  const inventoryData = [
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA",
      location: "Selangor",
      dates: "Jul 25, 2022 - Jul 31, 2022",
      totalAdPlays: "28,560",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00",
      preferredPrice: "MYR 1,000.00",
      status: "Pending"
    },
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA",
      location: "Selangor", 
      dates: "Jul 25, 2022 - Jul 31, 2022",
      totalAdPlays: "28,560",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00",
      preferredPrice: "MYR 1,000.00",
      status: "Pending"
    },
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA",
      location: "Selangor",
      dates: "Jul 25, 2022 - Jul 31, 2022", 
      totalAdPlays: "28,560",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00",
      preferredPrice: "MYR 1,000.00",
      status: "Pending"
    },
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA", 
      location: "Selangor",
      dates: "Jul 25, 2022 - Jul 31, 2022",
      totalAdPlays: "28,560",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00", 
      preferredPrice: "MYR 1,000.00",
      status: "Pending"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-gray-900">Negotiation</h1>
          </div>
          <Button
            onClick={() => setLocation("/campaigns")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <div className="mt-2">
          <span className="text-sm text-gray-600">Campaign 254</span>
        </div>
      </div>

      <div className="flex h-screen">
        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Cost Summary Cards */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <div className="bg-blue-100 rounded-lg p-4 text-center">
              <div className="text-sm text-gray-600 mb-1">Digital Billboards</div>
              <div className="font-semibold">MYR 1,000.00</div>
              <Button size="sm" variant="ghost" className="mt-2 w-full">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="bg-blue-100 rounded-lg p-4 text-center">
              <div className="text-sm text-gray-600 mb-1">Classic Billboards</div>
              <div className="font-semibold">MYR 0.00</div>
              <Button size="sm" variant="ghost" className="mt-2 w-full">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="bg-blue-100 rounded-lg p-4 text-center">
              <div className="text-sm text-gray-600 mb-1">Networks</div>
              <div className="font-semibold">MYR 0.00</div>
              <Button size="sm" variant="ghost" className="mt-2 w-full">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="bg-yellow-100 border-2 border-yellow-300 border-dashed rounded-lg p-4 text-center">
              <div className="text-sm text-gray-600 mb-1">Media Cost</div>
              <div className="font-semibold">MYR 1,000.00</div>
            </div>
            <div className="bg-blue-600 text-white rounded-lg p-4 text-center">
              <Button className="bg-transparent hover:bg-blue-700 text-white font-semibold w-full">
                Approve
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative flex items-center">
              <Input
                placeholder="Search Inventories"
                className="pr-20"
              />
              <div className="absolute right-2 flex items-center space-x-2">
                <Button size="sm" variant="ghost">
                  <Search className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Settings className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <HelpCircle className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inventory Image</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start/End Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Ad Plays</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Media Cost</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sub-Total</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preferred Price</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Negotiation Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {inventoryData.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-4">
                        <div className="flex items-center">
                          <div className="w-16 h-12 bg-blue-900 rounded flex items-center justify-center">
                            <span className="text-white text-xs font-bold">{item.id}</span>
                          </div>
                          <Badge className="ml-2 bg-gray-800 text-white">DATAPAIRED</Badge>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium">{item.siteName}</div>
                        <div className="text-sm text-gray-500">{item.location}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">{item.dates}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{item.totalAdPlays}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{item.mediaCost}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{item.subTotal}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{item.preferredPrice}</td>
                      <td className="px-4 py-4">
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                          {item.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Chat & Stats */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          {/* Stats Section */}
          <div className="p-4 border-b">
            <div className="mb-4">
              <div className="text-sm text-gray-600">Spots / Hour</div>
              <div className="text-2xl font-bold">240</div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs text-gray-500">Daily Ad Plays</div>
                <div className="font-semibold">19,887</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Total Ad Plays</div>
                <div className="font-semibold">132,209</div>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex items-center text-sm text-gray-600 mb-2">
                <HelpCircle className="w-4 h-4 mr-1" />
                Preferred Price
              </div>
              <div className="text-2xl font-bold">500</div>
              <div className="text-xs text-gray-500 mb-2">
                Provide preferred price against current Sub-Total.
                Prices have the potential to be negotiated.
                Let us know the budget you want & our sales
                guys will get back with the best deals we can offer.
              </div>
              <div className="bg-green-100 rounded p-2 text-center">
                <div className="text-xs text-gray-600">Current Sub-Total Price</div>
                <div className="font-bold">MYR 500</div>
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Chat History</h3>
            </div>
            
            <div className="flex-1 p-4 space-y-4">
              <div className="text-center text-gray-500 text-sm">
                <div>Hi</div>
                <div className="text-xs text-gray-400">01:39 PM</div>
              </div>
              
              <div className="flex justify-end">
                <div className="bg-blue-600 text-white rounded-lg px-3 py-2 max-w-xs">
                  <div className="text-sm">Hello</div>
                  <div className="text-xs opacity-75">01:41 PM</div>
                </div>
              </div>
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t">
              <div className="flex items-center space-x-2">
                <Input
                  placeholder="Write Your Message"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="flex-1"
                />
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}