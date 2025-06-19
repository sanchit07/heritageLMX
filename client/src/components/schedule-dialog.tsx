import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";

interface ScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  siteName: string;
  siteId: number;
  onSave: (schedule: ScheduleData) => void;
  existingSchedule?: ScheduleData | null;
  campaignStartDate?: string;
  campaignEndDate?: string;
  roadblockModeEnabled?: boolean;
  existingRoadblockGroups?: Array<{id: string, sites: any[], timeSlots: string[]}>;
  onSOVConflictDetected?: (conflictData: any) => void;
}

interface ScheduleData {
  startDate: Date;
  endDate: Date;
  selectedDays: string[];
  scheduleType: string;
  timeSlots: { start: string; end: string }[];
  isRoadblock?: boolean;
  roadblockGroupId?: string;
}

const DAYS_OF_WEEK = [
  { id: 'Sunday', label: 'Sunday', short: 'Sun' },
  { id: 'Monday', label: 'Monday', short: 'Mon' },
  { id: 'Tuesday', label: 'Tuesday', short: 'Tue' },
  { id: 'Wednesday', label: 'Wednesday', short: 'Wed' },
  { id: 'Thursday', label: 'Thursday', short: 'Thu' },
  { id: 'Friday', label: 'Friday', short: 'Fri' },
  { id: 'Saturday', label: 'Saturday', short: 'Sat' }
];

const TIME_SLOTS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00', '23:00',
  '00:00', '01:00'
];

export function ScheduleDialog({ open, onOpenChange, siteName, siteId, onSave, existingSchedule, campaignStartDate, campaignEndDate, roadblockModeEnabled = false, existingRoadblockGroups = [], onSOVConflictDetected }: ScheduleDialogProps) {
  const [startDate, setStartDate] = useState<Date>(new Date(campaignStartDate || '2025-06-10'));
  const [endDate, setEndDate] = useState<Date>(new Date(campaignEndDate || '2025-07-17'));
  const [selectedDays, setSelectedDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  const [scheduleType, setScheduleType] = useState('Dayparts');
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<string[]>(['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']);
  const [isRoadblock, setIsRoadblock] = useState(false);
  const [selectedRoadblockGroup, setSelectedRoadblockGroup] = useState<string>('');

  // Initialize with existing schedule data if editing
  useEffect(() => {
    if (existingSchedule) {
      setStartDate(new Date(existingSchedule.startDate));
      setEndDate(new Date(existingSchedule.endDate));
      setSelectedDays(existingSchedule.selectedDays);
      setSelectedTimeSlots(existingSchedule.timeSlots.map(slot => slot.start));
      setIsRoadblock(existingSchedule.isRoadblock || false);
      setSelectedRoadblockGroup(existingSchedule.roadblockGroupId || '');
    } else if (campaignStartDate && campaignEndDate) {
      setStartDate(new Date(campaignStartDate));
      setEndDate(new Date(campaignEndDate));
    }
  }, [existingSchedule, campaignStartDate, campaignEndDate]);

  // Detect overlaps with existing roadblock groups
  const detectOverlaps = () => {
    if (!roadblockModeEnabled || !isRoadblock) return [];
    
    return existingRoadblockGroups.filter(group => {
      return selectedTimeSlots.some(slot => group.timeSlots.includes(slot));
    });
  };

  const overlaps = detectOverlaps();

  const toggleDay = (dayId: string) => {
    setSelectedDays(prev => 
      prev.includes(dayId) 
        ? prev.filter(d => d !== dayId)
        : [...prev, dayId]
    );
  };

  const selectAllDays = () => {
    setSelectedDays(DAYS_OF_WEEK.map(d => d.id));
  };

  const toggleTimeSlot = (timeSlot: string) => {
    setSelectedTimeSlots(prev => 
      prev.includes(timeSlot) 
        ? prev.filter(t => t !== timeSlot)
        : [...prev, timeSlot]
    );
  };

  const selectAllTimeSlots = () => {
    setSelectedTimeSlots([...TIME_SLOTS]);
  };

  const handleSave = () => {
    const scheduleData: ScheduleData = {
      startDate,
      endDate,
      selectedDays,
      scheduleType,
      timeSlots: selectedTimeSlots.map(slot => ({ start: slot, end: slot })),
      isRoadblock: roadblockModeEnabled && isRoadblock,
      roadblockGroupId: roadblockModeEnabled && isRoadblock ? selectedRoadblockGroup || `RB-${Date.now()}` : undefined
    };
    onSave(scheduleData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {siteName} - Schedule Configuration
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-8 p-6">
          {/* Select dates of schedule */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Select dates of schedule</h3>
            <div className="space-y-4">
              <Label>Dates</Label>
              <div className="flex items-center gap-4">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="justify-start">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {format(startDate, 'MMM dd, yyyy')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => date && setStartDate(date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                
                <span>-</span>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="justify-start">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {format(endDate, 'MMM dd, yyyy')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={(date) => date && setEndDate(date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* Select days of schedule */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Select days of schedule</h3>
            <div className="space-y-4">
              <Button variant="outline" size="sm" onClick={selectAllDays}>
                Select All
              </Button>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => (
                  <Button
                    key={day.id}
                    variant={selectedDays.includes(day.id) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleDay(day.id)}
                    className="min-w-[80px]"
                  >
                    {day.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Select Schedule Type */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Select Schedule Type</h3>
            <Button variant="outline" disabled>
              {scheduleType}
            </Button>
          </div>

          {/* Roadblock Configuration */}
          {roadblockModeEnabled && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Roadblock Configuration</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isRoadblock}
                    onChange={(e) => setIsRoadblock(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label className="text-sm font-medium">Enable Roadblock for this schedule</label>
                </div>
                
                {isRoadblock && (
                  <div className="space-y-3">
                    {/* Overlap Warning */}
                    {overlaps.length > 0 && (
                      <div className="bg-orange-50 border border-orange-200 rounded p-3">
                        <div className="text-sm font-medium text-orange-800 mb-1">
                          ⚠️ Overlap Detected
                        </div>
                        <div className="text-xs text-orange-700">
                          Time slots overlap with existing roadblock groups: {overlaps.map(g => g.id).join(', ')}
                        </div>
                      </div>
                    )}
                    
                    {/* Roadblock Group Selection */}
                    <div>
                      <Label className="text-sm font-medium">Roadblock Group</Label>
                      <div className="mt-1">
                        <select
                          value={selectedRoadblockGroup}
                          onChange={(e) => setSelectedRoadblockGroup(e.target.value)}
                          className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                        >
                          <option value="">Create New Group</option>
                          {existingRoadblockGroups.map(group => (
                            <option key={group.id} value={group.id}>
                              Join Group {group.id} ({group.sites.length} sites)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded p-3">
                      <div className="text-xs text-blue-700">
                        💡 Roadblock schedules will play simultaneously across all selected sites at the same time slots.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Select dayparts when Ads will play */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Select dayparts when Ads will play</h3>
            <div className="space-y-4">
              <Button variant="outline" size="sm" onClick={selectAllTimeSlots}>
                Select All
              </Button>
              
              <div className="text-sm text-gray-600 mb-4">
                Showing operation hours common between the selected billboards<br/>
                The chart represents average hourly audience concentration for this location. The highest concentration index (100) represents the busiest hour based on historical trends. Please note that indexing is based on the average weekly audiences and does not distinguish between days of the week during your campaign period.
              </div>

              {/* Average Impressions Chart */}
              <div className="mb-6">
                <h4 className="font-medium mb-2">Average Impressions</h4>
                <div className="relative">
                  {/* Y-axis labels */}
                  <div className="absolute left-0 top-0 h-32 flex flex-col justify-between text-xs text-gray-500">
                    <span>100</span>
                    <span>80</span>
                    <span>60</span>
                    <span>40</span>
                    <span>20</span>
                    <span>0</span>
                  </div>
                  
                  {/* Chart bars */}
                  <div className="ml-8 flex items-end gap-1 h-32 bg-gray-50 p-2">
                    {TIME_SLOTS.map((time, index) => {
                      const height = Math.random() * 80 + 20; // Random height for demo
                      const isSelected = selectedTimeSlots.includes(time);
                      const isPeakHour = index >= 7 && index <= 10; // 14:00-17:00 as peak hours
                      
                      return (
                        <div
                          key={time}
                          className="flex flex-col items-center cursor-pointer"
                          onClick={() => toggleTimeSlot(time)}
                        >
                          <div 
                            className={`w-6 transition-colors ${
                              isSelected 
                                ? isPeakHour ? 'bg-orange-500' : 'bg-blue-500'
                                : 'bg-gray-300'
                            }`}
                            style={{ height: `${height}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* X-axis labels */}
                  <div className="ml-8 flex gap-1 mt-1">
                    {TIME_SLOTS.map((time) => (
                      <div key={time} className="w-6 text-xs text-center text-gray-500">
                        {time.slice(0, 2)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Time slot grid */}
              <div className="grid grid-cols-6 gap-2 mt-4">
                {TIME_SLOTS.map((time) => (
                  <div
                    key={time}
                    className={`p-2 text-center border-2 cursor-pointer transition-colors ${
                      selectedTimeSlots.includes(time)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => toggleTimeSlot(time)}
                  >
                    {time}
                  </div>
                ))}
              </div>

              {/* Selected time slots summary */}
              <div className="mt-4 p-4 bg-gray-50 rounded">
                <div className="text-sm font-medium mb-2">Selected Time Slots:</div>
                <div className="flex flex-wrap gap-1">
                  {selectedTimeSlots.map((time) => (
                    <Badge key={time} variant="secondary">
                      {time}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Apply
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}