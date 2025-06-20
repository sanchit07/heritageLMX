import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  Eye,
  Check,
  X
} from "lucide-react";

// Mock creative data
const mockCreative = {
  id: "CRV-2024-001",
  name: "Group__48107204.png",
  resolution: "576x960",
  duration: "0 sec",
  status: "Approved",
  format: "Image",
  startTime: "June 17th 2025, 12:00 am",
  endTime: "September 1st 2025, 11:59 pm",
  preview: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2ZmNDQ0NCIvPjx0ZXh0IHg9IjUwJSIgeT0iMjAlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiPk9JUyBCYW1ib288L3RleHQ+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJjZW50cmFsIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjIwIiBmb250LXdlaWdodD0iYm9sZCI+Q3JlYXRpdmUgaXM8L3RleHQ+PHRleHQgeD0iNTAlIiB5PSI4MCUiIGRvbWluYW50LWJhc2VsaW5lPSJjZW50cmFsIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE4IiBmb250LXdlaWdodD0iYm9sZCI+UGxheWluZzwvdGV4dD48L3N2Zz4="
};

// Generate schedule grid data
const generateScheduleGrid = () => {
  const dates = [];
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  
  // Generate 6 days starting from Jun-17
  const startDate = new Date(2025, 5, 17); // June 17, 2025
  for (let i = 0; i < 6; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    dates.push({
      date: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      day: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      fullDate: `${date.toLocaleDateString('en-US', { month: 'short' })}-${date.getDate()}`
    });
  }
  
  return { dates, hours };
};

export default function EditCreativePage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [selectedSignal, setSelectedSignal] = useState("weather-signal-1");
  const [selectedRule, setSelectedRule] = useState("");
  const [scheduleMode, setScheduleMode] = useState<"all" | "specific">("specific");
  const [startDate, setStartDate] = useState("2025-06-17T12:00");
  const [endDate, setEndDate] = useState("2025-09-01T23:59");
  const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set());

  // Mock weather signals that user has created
  const weatherSignals = [
    { id: "weather-signal-1", name: "Mumbai Weather Signal", type: "weather" },
    { id: "weather-signal-2", name: "Delhi Weather Signal", type: "weather" },
    { id: "weather-signal-3", name: "Bangalore Weather Signal", type: "weather" }
  ];

  // Dynamic rules based on selected signal (weather conditions)
  const getSignalRules = (signalId: string) => {
    return [
      { id: "sunny", name: "Sunny (>25°C)", condition: "sunny, temperature > 25°C" },
      { id: "rainy", name: "Rainy", condition: "precipitation > 0mm" },
      { id: "cloudy", name: "Cloudy", condition: "cloud cover > 70%" },
      { id: "hot", name: "Hot (>35°C)", condition: "temperature > 35°C" },
      { id: "cold", name: "Cold (<15°C)", condition: "temperature < 15°C" },
      { id: "humid", name: "Humid (>80%)", condition: "humidity > 80%" }
    ];
  };

  const campaignId = params.id;
  const creativeId = params.creativeId || "CRV-2024-001";
  const { dates, hours } = generateScheduleGrid();

  const handleBack = () => {
    setLocation(`/campaigns/creatives/${campaignId}`);
  };

  const handleSlotClick = (dateIndex: number, hourIndex: number) => {
    const slotKey = `${dateIndex}-${hourIndex}`;
    const newSelected = new Set(selectedSlots);
    
    if (newSelected.has(slotKey)) {
      newSelected.delete(slotKey);
    } else {
      newSelected.add(slotKey);
    }
    
    setSelectedSlots(newSelected);
  };

  const handleSelectAll = () => {
    if (scheduleMode === "all") {
      setSelectedSlots(new Set());
    } else {
      // Select all slots in specific mode
      const allSlots = new Set<string>();
      dates.forEach((_, dateIndex) => {
        hours.forEach((_, hourIndex) => {
          allSlots.add(`${dateIndex}-${hourIndex}`);
        });
      });
      setSelectedSlots(allSlots);
    }
  };

  const handlePreview = () => {
    console.log("Preview creative");
  };

  const handleDownload = () => {
    console.log("Download creative");
  };

  const handleApprove = () => {
    console.log("Approve creative");
  };

  const handleReject = () => {
    console.log("Reject creative");
  };

  const handleCancel = () => {
    setLocation(`/campaigns/creatives/${campaignId}`);
  };

  const handleSave = () => {
    console.log("Saving creative schedule and settings");
    setLocation(`/campaigns/creatives/${campaignId}`);
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{mockCreative.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Select value={selectedRule} onValueChange={setSelectedRule}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={handleBack}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Back
            </Button>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white px-6 py-3 border-b border-gray-200">
        <p className="text-sm text-gray-600">
          Please configure signal with line item to select your preferred rule. Multiple creatives scheduled on same date and time will be played in sequence.
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Schedule Configuration */}
        <div className="w-2/3 bg-white border-r border-gray-200 flex flex-col p-6 overflow-auto">
          {/* Date Range and Signal Configuration */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Date (s)</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <Input 
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-48"
                />
              </div>
              <span className="text-gray-500">to</span>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <Input 
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-48"
                />
              </div>
            </div>
            
            {/* Signal Configuration */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900">Configure Signal:</span>
                <Select value={selectedSignal} onValueChange={setSelectedSignal}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select weather signal" />
                  </SelectTrigger>
                  <SelectContent>
                    {weatherSignals.map((signal) => (
                      <SelectItem key={signal.id} value={signal.id}>
                        {signal.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900">Rule:</span>
                <Select value={selectedRule} onValueChange={setSelectedRule}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select weather condition" />
                  </SelectTrigger>
                  <SelectContent>
                    {getSignalRules(selectedSignal).map((rule) => (
                      <SelectItem key={rule.id} value={rule.id}>
                        {rule.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Schedule Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Schedule</h3>
              <Button 
                variant="link" 
                onClick={handleSelectAll}
                className="text-blue-600 hover:text-blue-700"
              >
                Select All
              </Button>
            </div>

            {/* Schedule Mode Toggle */}
            <div className="flex items-center gap-6 mb-6">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={scheduleMode === "all"}
                  onChange={() => setScheduleMode("all")}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm font-medium text-gray-900">All Hours</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={scheduleMode === "specific"}
                  onChange={() => setScheduleMode("specific")}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm font-medium text-gray-900">Specific Hours</span>
              </label>
            </div>

            {/* Schedule Grid */}
            {scheduleMode === "specific" && (
              <div className="bg-white border border-gray-200 rounded-lg p-4 overflow-x-auto">
                <div className="min-w-max">
                  {/* Title */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 uppercase tracking-wide">HOUR</h4>
                  </div>
                  
                  {/* Header Row with Hours */}
                  <div className="flex gap-1 mb-2">
                    <div className="w-16 text-xs font-medium text-gray-900 text-center py-2 bg-gray-100 rounded">DATES</div>
                    {/* Show hours 06, 07, 08... 23, 00, 01... 05 */}
                    {[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5].map((hour) => (
                      <div key={hour} className="w-8 text-xs font-medium text-gray-900 text-center py-1 bg-gray-100 rounded">
                        {hour.toString().padStart(2, '0')}
                      </div>
                    ))}
                    <div className="w-12 text-xs font-medium text-gray-900 text-center py-2 bg-gray-100 rounded">DAYS</div>
                  </div>

                  {/* Schedule Rows */}
                  {dates.map((date, dateIndex) => (
                    <div key={dateIndex} className="flex gap-1 mb-1">
                      <div className="w-16 text-xs font-medium text-gray-900 text-center py-2 bg-blue-600 text-white rounded">
                        {date.fullDate}
                      </div>
                      {/* Hour buttons following the same order */}
                      {[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5].map((hourNum) => {
                        const slotKey = `${dateIndex}-${hourNum}`;
                        const isSelected = selectedSlots.has(slotKey);
                        return (
                          <button
                            key={hourNum}
                            onClick={() => handleSlotClick(dateIndex, hourNum)}
                            className={`w-8 h-8 rounded text-xs font-bold transition-colors border ${
                              isSelected
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-white text-blue-600 hover:bg-blue-50 border-blue-600"
                            }`}
                          >
                            {hourNum.toString().padStart(2, '0')}
                          </button>
                        );
                      })}
                      <div className="w-12 text-xs font-medium text-gray-900 text-center py-2 bg-blue-600 text-white rounded">
                        {date.day}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Hours Selected Message */}
            {scheduleMode === "all" && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                <div className="text-blue-800 font-medium mb-2">All Hours Selected</div>
                <div className="text-blue-600 text-sm">Creative will play during all available hours for the selected date range.</div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Preview and Details */}
        <div className="w-1/3 bg-white flex flex-col">
          {/* Creative Details */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-900">Resolution:</span>
                <div className="text-gray-600">{mockCreative.resolution}</div>
                <div className="text-gray-500">(W x H) px</div>
              </div>
              <div>
                <span className="font-medium text-gray-900">Duration:</span>
                <div className="text-gray-600">{mockCreative.duration}</div>
              </div>
              <div>
                <span className="font-medium text-gray-900">Status:</span>
                <div className="text-green-600 font-medium">{mockCreative.status}</div>
                <div className="text-gray-500">(2/2)</div>
              </div>
              <div>
                <span className="font-medium text-gray-900">Start Time:</span>
                <div className="text-gray-600">{mockCreative.startTime}</div>
              </div>
              <div>
                <span className="font-medium text-gray-900">End Time:</span>
                <div className="text-gray-600">{mockCreative.endTime}</div>
              </div>
              <div>
                <span className="font-medium text-gray-900">Format:</span>
                <div className="text-gray-600">{mockCreative.format}</div>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3">Preview</h4>
            <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
              <img 
                src={mockCreative.preview}
                alt="Creative preview"
                className="max-w-full max-h-48 rounded"
              />
            </div>
          </div>

          {/* Creative History */}
          <div className="px-6 py-4 border-b border-gray-200 flex-1">
            <h4 className="font-semibold text-gray-900 mb-3">Creative History</h4>
            <div className="text-sm text-gray-600">
              <div className="mb-2">
                <span className="font-medium">Created:</span> Dec 15, 2024 2:30 PM
              </div>
              <div className="mb-2">
                <span className="font-medium">Last Modified:</span> Dec 18, 2024 4:15 PM
              </div>
              <div className="mb-2">
                <span className="font-medium">Approved by:</span> Sarah Johnson
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="px-6 py-4 space-y-3">
            <Button 
              onClick={handlePreview}
              variant="outline" 
              className="w-full flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Preview
            </Button>
            <Button 
              onClick={handleDownload}
              variant="outline" 
              className="w-full flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
            <div className="flex gap-2">
              <Button 
                onClick={handleApprove}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Approve
              </Button>
              <Button 
                onClick={handleReject}
                variant="outline" 
                className="flex-1 border-red-300 text-red-700 hover:bg-red-50 flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Reject
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}