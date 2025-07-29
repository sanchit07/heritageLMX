import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar as CalendarIcon, Clock, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { formatDuration, calculateDurationMinutes, validateRoadblockDuration } from "@/utils/roadblock-duration";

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
  roadblockDurationMinutes?: number;
  roadblockMaxDuration?: number;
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
  roadblockDurationMinutes?: number;
  roadblockStartTime?: string;
  roadblockEndTime?: string;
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

export function ScheduleDialog({ 
  open, 
  onOpenChange, 
  siteName, 
  siteId, 
  onSave, 
  existingSchedule, 
  campaignStartDate, 
  campaignEndDate, 
  roadblockModeEnabled = false, 
  roadblockDurationMinutes = 60,
  roadblockMaxDuration = 480,
  existingRoadblockGroups = [], 
  onSOVConflictDetected 
}: ScheduleDialogProps) {
  const [startDate, setStartDate] = useState<Date>(new Date(campaignStartDate || '2025-06-10'));
  const [endDate, setEndDate] = useState<Date>(new Date(campaignEndDate || '2025-07-17'));
  const [selectedDays, setSelectedDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  const [scheduleType, setScheduleType] = useState('Dayparts');
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<string[]>(['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']);
  const [isRoadblock, setIsRoadblock] = useState(false);
  const [selectedRoadblockGroup, setSelectedRoadblockGroup] = useState<string>('');
  const [requestedSOV, setRequestedSOV] = useState<number>(20);
  const [showConflictDetected, setShowConflictDetected] = useState(false);
  const [roadblockDuration, setRoadblockDuration] = useState<number>(roadblockDurationMinutes);
  const [roadblockStartTime, setRoadblockStartTime] = useState<string>('09:00');
  const [roadblockEndTime, setRoadblockEndTime] = useState<string>('10:00');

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
    // Check for SOV conflicts before saving
    if (onSOVConflictDetected && siteId) {
      const proposedSchedule = {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        timeSlots: selectedTimeSlots,
        days: selectedDays,
        requestedSOV
      };

      // Mock conflict detection - would normally call the conflict detection function from parent
      const mockConflictData = {
        hasConflict: requestedSOV > 15, // Simulate conflict when SOV > 15%
        totalExistingSOV: 80,
        availableSOV: 20,
        requestedSOV,
        excessSOV: Math.max(0, 80 + requestedSOV - 100),
        affectedCampaigns: requestedSOV > 15 ? [
          {
            id: 'CAMP-001',
            campaignName: 'Nike Summer Collection',
            startDate: '2025-06-01',
            endDate: '2025-06-30',
            timeSlots: ['06:00', '07:00', '08:00'],
            days: ['Monday', 'Tuesday', 'Wednesday'],
            sovPercentage: 45,
            status: 'confirmed' as const
          }
        ] : [],
        canProceedWithRoadblock: true,
        suggestions: [
          `Reduce requested SOV to 20% or less`,
          'Adjust time slots to avoid conflicts',
          'Choose different days',
          'Enable roadblock to override existing bookings'
        ]
      };

      if (mockConflictData.hasConflict && !isRoadblock) {
        onSOVConflictDetected(mockConflictData);
        return; // Don't save yet, wait for user decision
      }
    }

    const scheduleData: ScheduleData = {
      startDate,
      endDate,
      selectedDays,
      scheduleType,
      timeSlots: selectedTimeSlots.map(slot => ({ start: slot, end: slot })),
      isRoadblock: roadblockModeEnabled && isRoadblock,
      roadblockGroupId: roadblockModeEnabled && isRoadblock ? selectedRoadblockGroup || `RB-${Date.now()}` : undefined,
      roadblockDurationMinutes: roadblockModeEnabled && isRoadblock ? roadblockDuration : undefined,
      roadblockStartTime: roadblockModeEnabled && isRoadblock ? roadblockStartTime : undefined,
      roadblockEndTime: roadblockModeEnabled && isRoadblock ? roadblockEndTime : undefined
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

          {/* SOV Request */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Share of Voice (SOV)</h3>
            <div className="space-y-2">
              <Label htmlFor="sov-input">Requested SOV Percentage</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="sov-input"
                  type="number"
                  min="1"
                  max="100"
                  value={requestedSOV}
                  onChange={(e) => setRequestedSOV(Number(e.target.value))}
                  className="w-24"
                />
                <span className="text-sm text-gray-600">%</span>
              </div>
              <div className="text-xs text-gray-500">
                Specify what percentage of advertising space you want during selected time slots
              </div>
            </div>
          </div>

          {/* Availability Calendar */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Availability Calendar</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 p-1">
                    {day}
                  </div>
                ))}
              </div>
              
              {/* Calendar Grid - Mock 4 weeks */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 28 }, (_, i) => {
                  const day = i + 1;
                  const isSelected = selectedDays.includes(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i % 7]);
                  const hasBooking = [5, 12, 19, 26].includes(day); // Mock existing bookings
                  const isAvailable = !hasBooking;
                  
                  return (
                    <div
                      key={i}
                      className={`
                        h-8 text-xs flex items-center justify-center rounded cursor-pointer
                        ${hasBooking ? 'bg-red-200 text-red-800' : 
                          isSelected ? 'bg-blue-500 text-white' : 
                          'bg-white border hover:bg-gray-100'}
                      `}
                      title={
                        hasBooking ? 'Fully booked' :
                        isSelected ? 'Selected for your campaign' :
                        'Available'
                      }
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
              
              <div className="flex items-center gap-4 mt-3 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                  <span>Your Selection</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-200 rounded"></div>
                  <span>Existing Bookings</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-white border rounded"></div>
                  <span>Available</span>
                </div>
              </div>
            </div>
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
                    
                    {/* Roadblock Duration Controls */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Roadblock Duration per Day</Label>
                      
                      {/* Duration Input */}
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs text-gray-600">Start Time</Label>
                          <Input
                            type="time"
                            value={roadblockStartTime}
                            onChange={(e) => {
                              setRoadblockStartTime(e.target.value);
                              const duration = calculateDurationMinutes(e.target.value, roadblockEndTime);
                              setRoadblockDuration(duration);
                            }}
                            className="text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600">End Time</Label>
                          <Input
                            type="time"
                            value={roadblockEndTime}
                            onChange={(e) => {
                              setRoadblockEndTime(e.target.value);
                              const duration = calculateDurationMinutes(roadblockStartTime, e.target.value);
                              setRoadblockDuration(duration);
                            }}
                            className="text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600">Duration</Label>
                          <div className="p-2 bg-gray-50 rounded text-center text-sm font-medium">
                            {formatDuration(roadblockDuration)}
                          </div>
                        </div>
                      </div>

                      {/* Duration Slider */}
                      <div className="space-y-2">
                        <Label className="text-xs text-gray-600">Quick Duration (1 min - 8 hours)</Label>
                        <Slider
                          value={[roadblockDuration]}
                          onValueChange={(value) => {
                            const minutes = value[0];
                            setRoadblockDuration(minutes);
                            // Update start/end times based on duration
                            const startMinutes = 9 * 60; // 09:00
                            const endMinutes = startMinutes + minutes;
                            setRoadblockStartTime('09:00');
                            setRoadblockEndTime(`${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`);
                          }}
                          max={roadblockMaxDuration}
                          min={1}
                          step={15}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>1 min</span>
                          <span>{formatDuration(roadblockMaxDuration)}</span>
                        </div>
                      </div>

                      {/* Duration Validation */}
                      {(() => {
                        const validation = validateRoadblockDuration(roadblockDuration, 0, roadblockMaxDuration);
                        if (!validation.isValid && validation.error) {
                          return (
                            <Alert variant="destructive">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription className="text-sm">
                                {validation.error}
                              </AlertDescription>
                            </Alert>
                          );
                        }
                        if (validation.warning) {
                          return (
                            <Alert>
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription className="text-sm">
                                {validation.warning}
                              </AlertDescription>
                            </Alert>
                          );
                        }
                        return null;
                      })()}

                      {/* Quick Presets */}
                      <div>
                        <Label className="text-xs text-gray-600">Quick Presets</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {[15, 30, 60, 120, 240, 480].map((preset) => {
                            const isValid = preset <= roadblockMaxDuration;
                            return (
                              <button
                                key={preset}
                                onClick={() => {
                                  if (isValid) {
                                    setRoadblockDuration(preset);
                                    setRoadblockStartTime('09:00');
                                    const endMinutes = 9 * 60 + preset;
                                    setRoadblockEndTime(`${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`);
                                  }
                                }}
                                disabled={!isValid}
                                className={`px-2 py-1 text-xs rounded border ${
                                  roadblockDuration === preset
                                    ? "bg-blue-500 text-white border-blue-500"
                                    : isValid
                                    ? "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                    : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                }`}
                              >
                                {formatDuration(preset)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded p-3">
                      <div className="text-xs text-blue-700">
                        🚧 Roadblock schedules will play simultaneously across all selected sites for {formatDuration(roadblockDuration)} per day.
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