import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Clock, AlertTriangle, CheckCircle } from "lucide-react";

interface RoadblockDurationPickerProps {
  duration: number; // Duration in minutes
  onDurationChange: (minutes: number) => void;
  usedDuration?: number; // Already used duration for the day
  maxDuration?: number; // Maximum allowed duration (default 8 hours = 480 minutes)
  disabled?: boolean;
}

const MIN_DURATION = 1; // 1 minute
const DEFAULT_MAX_DURATION = 480; // 8 hours

export function RoadblockDurationPicker({
  duration,
  onDurationChange,
  usedDuration = 0,
  maxDuration = DEFAULT_MAX_DURATION,
  disabled = false
}: RoadblockDurationPickerProps) {
  const [hours, setHours] = useState(Math.floor(duration / 60));
  const [minutes, setMinutes] = useState(duration % 60);

  // Update local state when duration prop changes
  useEffect(() => {
    setHours(Math.floor(duration / 60));
    setMinutes(duration % 60);
  }, [duration]);

  // Calculate total minutes and update parent
  const updateDuration = (newHours: number, newMinutes: number) => {
    const totalMinutes = newHours * 60 + newMinutes;
    
    // Validate constraints
    if (totalMinutes < MIN_DURATION) {
      return;
    }
    
    if (totalMinutes + usedDuration > maxDuration) {
      return;
    }
    
    setHours(newHours);
    setMinutes(newMinutes);
    onDurationChange(totalMinutes);
  };

  const handleHoursChange = (value: string) => {
    const newHours = Math.max(0, Math.min(8, parseInt(value) || 0));
    updateDuration(newHours, minutes);
  };

  const handleMinutesChange = (value: string) => {
    const newMinutes = Math.max(0, Math.min(59, parseInt(value) || 0));
    updateDuration(hours, newMinutes);
  };

  const handleSliderChange = (value: number[]) => {
    const totalMinutes = value[0];
    const newHours = Math.floor(totalMinutes / 60);
    const newMinutes = totalMinutes % 60;
    updateDuration(newHours, newMinutes);
  };

  const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const availableDuration = maxDuration - usedDuration;
  const isAtLimit = duration + usedDuration >= maxDuration;
  const isNearLimit = duration + usedDuration > maxDuration * 0.8;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center text-lg">
          <Clock className="h-5 w-5 mr-2" />
          Roadblock Duration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Duration Input Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="hours">Hours (0-8)</Label>
            <Input
              id="hours"
              type="number"
              min="0"
              max="8"
              value={hours}
              onChange={(e) => handleHoursChange(e.target.value)}
              disabled={disabled}
              className="text-center"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="minutes">Minutes (0-59)</Label>
            <Input
              id="minutes"
              type="number"
              min="0"
              max="59"
              value={minutes}
              onChange={(e) => handleMinutesChange(e.target.value)}
              disabled={disabled}
              className="text-center"
            />
          </div>
        </div>

        {/* Duration Slider */}
        <div className="space-y-4">
          <Label>Quick Selection</Label>
          <Slider
            value={[duration]}
            onValueChange={handleSliderChange}
            max={availableDuration}
            min={MIN_DURATION}
            step={15} // 15-minute increments
            disabled={disabled}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>1 min</span>
            <span>{formatDuration(availableDuration)}</span>
          </div>
        </div>

        {/* Duration Display */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="font-medium">Selected Duration:</span>
          <Badge variant={isAtLimit ? "destructive" : isNearLimit ? "secondary" : "default"} className="text-lg px-3 py-1">
            {formatDuration(duration)}
          </Badge>
        </div>

        {/* Usage Summary */}
        {usedDuration > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Already Used Today:</span>
              <span className="font-medium">{formatDuration(usedDuration)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>After This Roadblock:</span>
              <span className="font-medium">{formatDuration(duration + usedDuration)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span>Remaining Available:</span>
              <span className={availableDuration - duration < 60 ? "text-red-600" : "text-green-600"}>
                {formatDuration(availableDuration - duration)}
              </span>
            </div>
          </div>
        )}

        {/* Validation Alerts */}
        {isAtLimit && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Maximum daily roadblock duration (8 hours) reached. Reduce duration or schedule for another day.
            </AlertDescription>
          </Alert>
        )}

        {isNearLimit && !isAtLimit && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Approaching daily limit. Only {formatDuration(availableDuration - duration)} remaining for today.
            </AlertDescription>
          </Alert>
        )}

        {duration >= MIN_DURATION && !isNearLimit && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Duration is valid. Roadblock will run for {formatDuration(duration)} during selected time slots.
            </AlertDescription>
          </Alert>
        )}

        {/* Quick Duration Presets */}
        <div className="space-y-2">
          <Label>Quick Presets</Label>
          <div className="flex flex-wrap gap-2">
            {[15, 30, 60, 120, 240, 480].map((preset) => {
              const isAvailable = preset + usedDuration <= maxDuration;
              return (
                <button
                  key={preset}
                  onClick={() => isAvailable && onDurationChange(preset)}
                  disabled={disabled || !isAvailable}
                  className={`px-3 py-1 text-xs rounded border ${
                    duration === preset
                      ? "bg-blue-500 text-white border-blue-500"
                      : isAvailable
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
      </CardContent>
    </Card>
  );
}