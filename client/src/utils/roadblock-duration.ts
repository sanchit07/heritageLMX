/**
 * Utility functions for roadblock duration management
 */

export interface RoadblockSchedule {
  id: string;
  date: string;
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  durationMinutes: number;
}

/**
 * Calculate duration between two times in minutes
 */
export function calculateDurationMinutes(startTime: string, endTime: string): number {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  
  // Handle crossing midnight
  if (endMinutes < startMinutes) {
    return (24 * 60) - startMinutes + endMinutes;
  }
  
  return endMinutes - startMinutes;
}

/**
 * Format minutes to human readable duration
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Convert time string to minutes since midnight
 */
export function timeToMinutes(timeString: string): number {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert minutes since midnight to time string
 */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Validate roadblock duration constraints
 */
export function validateRoadblockDuration(
  duration: number,
  usedDuration: number = 0,
  maxDuration: number = 480
): {
  isValid: boolean;
  error?: string;
  warning?: string;
} {
  const MIN_DURATION = 1;
  
  if (duration < MIN_DURATION) {
    return {
      isValid: false,
      error: `Minimum roadblock duration is ${MIN_DURATION} minute`
    };
  }
  
  if (duration + usedDuration > maxDuration) {
    return {
      isValid: false,
      error: `Total daily roadblock duration cannot exceed ${formatDuration(maxDuration)}`
    };
  }
  
  const remaining = maxDuration - (duration + usedDuration);
  if (remaining < 60) { // Less than 1 hour remaining
    return {
      isValid: true,
      warning: `Only ${formatDuration(remaining)} remaining for today`
    };
  }
  
  return { isValid: true };
}

/**
 * Calculate total used duration for a specific date
 */
export function calculateUsedDuration(
  schedules: RoadblockSchedule[],
  date: string,
  excludeScheduleId?: string
): number {
  return schedules
    .filter(schedule => 
      schedule.date === date && 
      schedule.id !== excludeScheduleId
    )
    .reduce((total, schedule) => total + schedule.durationMinutes, 0);
}

/**
 * Check for time slot overlaps
 */
export function checkTimeOverlap(
  startTime1: string,
  endTime1: string,
  startTime2: string,
  endTime2: string
): boolean {
  const start1 = timeToMinutes(startTime1);
  const end1 = timeToMinutes(endTime1);
  const start2 = timeToMinutes(startTime2);
  const end2 = timeToMinutes(endTime2);
  
  return start1 < end2 && start2 < end1;
}

/**
 * Generate suggested time slots based on available duration
 */
export function generateSuggestedTimeSlots(
  availableDuration: number,
  existingSchedules: RoadblockSchedule[] = [],
  date: string
): { startTime: string; endTime: string; duration: number }[] {
  const suggestions = [];
  const businessHours = [
    { start: '06:00', end: '10:00', label: 'Morning Prime' },
    { start: '12:00', end: '14:00', label: 'Lunch Hour' },
    { start: '17:00', end: '20:00', label: 'Evening Prime' },
    { start: '20:00', end: '23:00', label: 'Night Time' }
  ];
  
  for (const period of businessHours) {
    const periodDuration = calculateDurationMinutes(period.start, period.end);
    
    // Check if this period has conflicts with existing schedules
    const hasConflict = existingSchedules.some(schedule => 
      schedule.date === date &&
      checkTimeOverlap(period.start, period.end, schedule.startTime, schedule.endTime)
    );
    
    if (!hasConflict && periodDuration <= availableDuration) {
      suggestions.push({
        startTime: period.start,
        endTime: period.end,
        duration: periodDuration
      });
    }
  }
  
  return suggestions;
}

/**
 * Validate roadblock schedule against existing schedules
 */
export function validateRoadblockSchedule(
  newSchedule: {
    date: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
  },
  existingSchedules: RoadblockSchedule[],
  maxDuration: number = 480
): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Check duration constraints
  const durationValidation = validateRoadblockDuration(
    newSchedule.durationMinutes,
    calculateUsedDuration(existingSchedules, newSchedule.date),
    maxDuration
  );
  
  if (!durationValidation.isValid && durationValidation.error) {
    errors.push(durationValidation.error);
  }
  
  if (durationValidation.warning) {
    warnings.push(durationValidation.warning);
  }
  
  // Check for time overlaps
  const overlappingSchedules = existingSchedules.filter(schedule =>
    schedule.date === newSchedule.date &&
    checkTimeOverlap(
      newSchedule.startTime,
      newSchedule.endTime,
      schedule.startTime,
      schedule.endTime
    )
  );
  
  if (overlappingSchedules.length > 0) {
    errors.push(`Time slot conflicts with ${overlappingSchedules.length} existing roadblock(s)`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}