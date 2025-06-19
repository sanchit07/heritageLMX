import { useState } from "react";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  X, 
  AlertTriangle, 
  CheckCircle, 
  Info 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Creative {
  id: string;
  name: string;
  format: string;
  duration?: number;
  size?: string;
  status: 'approved' | 'pending' | 'rejected';
}

interface Schedule {
  id: string;
  inventoryId: string;
  period: string;
  playDays: string[];
  plannedAdPlays: number;
  sovPercentage: number;
}

interface Inventory {
  id: string;
  name: string;
  type: 'Digital' | 'Classic';
  location: string;
  schedules: Schedule[];
}

interface CreativeAssignment {
  id: string;
  scheduleId: string;
  creativeId: string;
  assignedPlays: number;
  sovPercentage: number;
}

// Mock data
const mockCreatives: Creative[] = [
  { id: '1', name: 'Summer Sale Banner', format: 'Video', duration: 15, status: 'approved' },
  { id: '2', name: 'Product Launch Static', format: 'Image', size: '1920x1080', status: 'approved' },
  { id: '3', name: 'Brand Awareness Video', format: 'Video', duration: 30, status: 'approved' },
  { id: '4', name: 'Holiday Special', format: 'Image', size: '1920x1080', status: 'pending' },
  { id: '5', name: 'Flash Sale Animation', format: 'Video', duration: 10, status: 'approved' }
];

const mockInventories: Inventory[] = [
  {
    id: '1',
    name: 'Digital Billboard Alpha',
    type: 'Digital',
    location: 'Downtown Plaza',
    schedules: [
      {
        id: 's1',
        inventoryId: '1',
        period: 'Jul 25 - Jul 31, 2025',
        playDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        plannedAdPlays: 2400,
        sovPercentage: 10
      },
      {
        id: 's2',
        inventoryId: '1',
        period: 'Aug 01 - Aug 31, 2025',
        playDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        plannedAdPlays: 3600,
        sovPercentage: 15
      }
    ]
  },
  {
    id: '2',
    name: 'Static Billboard Beta',
    type: 'Classic',
    location: 'Shopping Center',
    schedules: [
      {
        id: 's3',
        inventoryId: '2',
        period: 'Jul 25 - Jul 31, 2025',
        playDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        plannedAdPlays: 1,
        sovPercentage: 100
      }
    ]
  },
  {
    id: '3',
    name: 'Digital Billboard Gamma',
    type: 'Digital',
    location: 'Business District',
    schedules: [
      {
        id: 's4',
        inventoryId: '3',
        period: 'Jul 25 - Jul 31, 2025',
        playDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        plannedAdPlays: 1800,
        sovPercentage: 5
      },
      {
        id: 's5',
        inventoryId: '3',
        period: 'Aug 01 - Aug 31, 2025',
        playDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        plannedAdPlays: 7200,
        sovPercentage: 20
      }
    ]
  }
];

export default function AssignCreatives() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // State for creative assignments
  const [creativeAssignments, setCreativeAssignments] = useState<CreativeAssignment[]>([]);

  // Calculate totals
  const totalInventories = mockInventories.length;
  const totalSchedules = mockInventories.reduce((acc, inv) => acc + inv.schedules.length, 0);
  const totalPlannedAdPlays = mockInventories.reduce((acc, inv) => 
    acc + inv.schedules.reduce((schedAcc, sched) => schedAcc + sched.plannedAdPlays, 0), 0);
  const totalCreativesUploaded = mockCreatives.filter(c => c.status === 'approved').length;

  // Calculate assigned plays
  const totalAssignedPlays = creativeAssignments.reduce((acc, assignment) => acc + assignment.assignedPlays, 0);

  // Add creative assignment to a schedule
  const addCreativeAssignment = (scheduleId: string) => {
    const newAssignment: CreativeAssignment = {
      id: `assignment-${Date.now()}`,
      scheduleId,
      creativeId: '',
      assignedPlays: 0,
      sovPercentage: 0
    };
    setCreativeAssignments([...creativeAssignments, newAssignment]);
  };

  // Remove creative assignment
  const removeCreativeAssignment = (assignmentId: string) => {
    setCreativeAssignments(creativeAssignments.filter(a => a.id !== assignmentId));
  };

  // Update creative assignment
  const updateCreativeAssignment = (assignmentId: string, field: keyof CreativeAssignment, value: any) => {
    setCreativeAssignments(creativeAssignments.map(assignment => 
      assignment.id === assignmentId 
        ? { ...assignment, [field]: value }
        : assignment
    ));
  };

  // Get assignments for a specific schedule
  const getScheduleAssignments = (scheduleId: string) => {
    return creativeAssignments.filter(a => a.scheduleId === scheduleId);
  };

  // Calculate assignment validation for a schedule
  const getScheduleValidation = (schedule: Schedule) => {
    const assignments = getScheduleAssignments(schedule.id);
    const assignedPlays = assignments.reduce((acc, a) => acc + a.assignedPlays, 0);
    const difference = schedule.plannedAdPlays - assignedPlays;
    
    return {
      assignedPlays,
      plannedPlays: schedule.plannedAdPlays,
      difference,
      isComplete: difference === 0,
      isUnderAllocated: difference > 0,
      isOverAllocated: difference < 0
    };
  };

  // Get overall validation status
  const getOverallValidation = () => {
    const allSchedules = mockInventories.flatMap(inv => inv.schedules);
    let underAllocatedSchedules = 0;
    let overAllocatedSchedules = 0;
    let completeSchedules = 0;

    allSchedules.forEach(schedule => {
      const validation = getScheduleValidation(schedule);
      if (validation.isUnderAllocated) underAllocatedSchedules++;
      else if (validation.isOverAllocated) overAllocatedSchedules++;
      else completeSchedules++;
    });

    return {
      total: allSchedules.length,
      complete: completeSchedules,
      underAllocated: underAllocatedSchedules,
      overAllocated: overAllocatedSchedules,
      isAllComplete: completeSchedules === allSchedules.length
    };
  };

  const overallValidation = getOverallValidation();

  const handleSaveAndContinue = () => {
    if (!overallValidation.isAllComplete) {
      toast({
        title: "Incomplete Assignments",
        description: "Please complete all creative assignments before proceeding.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Creative Assignments Saved",
      description: "Proceeding to final proposal generation.",
    });
    
    setLocation("/campaigns/review/1");
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">Assign Creatives</h1>
              <p className="text-gray-600">Distribute planned ad plays among your creatives for each schedule</p>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setLocation("/campaigns/plan")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Campaign Planning
            </Button>
          </div>

          {/* Campaign Summary */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{totalInventories}</div>
                <div className="text-sm text-gray-600">Total Inventories</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{totalSchedules}</div>
                <div className="text-sm text-gray-600">Total Schedules</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{totalPlannedAdPlays.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Total Planned Ad Plays</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{totalCreativesUploaded}</div>
                <div className="text-sm text-gray-600">Total Creatives Uploaded</div>
              </CardContent>
            </Card>
          </div>

          {/* Inventory Creative Assignment */}
          <div className="space-y-6">
            {mockInventories.map(inventory => (
              <div key={inventory.id}>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Badge variant={inventory.type === 'Digital' ? 'default' : 'secondary'}>
                    {inventory.type}
                  </Badge>
                  {inventory.name} - {inventory.location}
                </h2>
                
                {inventory.schedules.map(schedule => {
                  const validation = getScheduleValidation(schedule);
                  const assignments = getScheduleAssignments(schedule.id);
                  
                  return (
                    <Card key={schedule.id} className="mb-4">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{schedule.period}</h3>
                            <p className="text-sm text-gray-500">
                              {schedule.playDays.join(", ")} • SOV: {schedule.sovPercentage}%
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-600">
                              Planned Ad Plays: <strong>{schedule.plannedAdPlays.toLocaleString()}</strong>
                            </div>
                            <div className={`text-sm font-medium ${
                              validation.isComplete ? 'text-green-600' : 
                              validation.isUnderAllocated ? 'text-red-600' : 'text-orange-600'
                            }`}>
                              Assigned: {validation.assignedPlays.toLocaleString()}
                              {validation.difference !== 0 && (
                                <span className="ml-1">
                                  ({validation.difference > 0 ? '-' : '+'}{Math.abs(validation.difference).toLocaleString()})
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent>
                        <div className="space-y-3">
                          {assignments.map(assignment => (
                            <div key={assignment.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                              <div className="flex-1">
                                <Select 
                                  value={assignment.creativeId} 
                                  onValueChange={(value) => updateCreativeAssignment(assignment.id, 'creativeId', value)}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select Creative" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {mockCreatives.filter(c => c.status === 'approved').map(creative => (
                                      <SelectItem key={creative.id} value={creative.id}>
                                        <div className="flex items-center gap-2">
                                          <span>{creative.name}</span>
                                          <Badge variant="outline" className="text-xs">
                                            {creative.format}
                                          </Badge>
                                        </div>
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="w-32">
                                <Input 
                                  type="number" 
                                  placeholder="Ad Plays"
                                  value={assignment.assignedPlays || ''}
                                  onChange={(e) => updateCreativeAssignment(assignment.id, 'assignedPlays', parseInt(e.target.value) || 0)}
                                />
                              </div>
                              <div className="w-24">
                                <Input 
                                  type="number" 
                                  placeholder="SOV %"
                                  value={assignment.sovPercentage || ''}
                                  onChange={(e) => updateCreativeAssignment(assignment.id, 'sovPercentage', parseInt(e.target.value) || 0)}
                                />
                              </div>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => removeCreativeAssignment(assignment.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                          
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => addCreativeAssignment(schedule.id)}
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                          >
                            <Plus className="w-4 h-4" />
                            Assign Another Creative
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Validation Status */}
          <div className="space-y-4 mt-8">
            {overallValidation.underAllocated > 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {overallValidation.underAllocated} schedule(s) are under-allocated. 
                  Please assign more creatives to reach the planned ad plays.
                </AlertDescription>
              </Alert>
            )}
            
            {overallValidation.overAllocated > 0 && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  {overallValidation.overAllocated} schedule(s) are over-allocated. 
                  Consider reducing assignments or updating planned plays.
                </AlertDescription>
              </Alert>
            )}

            {totalAssignedPlays !== totalPlannedAdPlays && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Total assigned ad plays across all creatives: {totalAssignedPlays.toLocaleString()} / {totalPlannedAdPlays.toLocaleString()}
                </AlertDescription>
              </Alert>
            )}

            {overallValidation.isAllComplete && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Creative assignments are complete! All schedules have been properly allocated.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/campaigns/plan")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous: Schedule
            </Button>
            
            <Button 
              onClick={handleSaveAndContinue}
              disabled={!overallValidation.isAllComplete}
              className="flex items-center gap-2"
            >
              Next: Final Proposal
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}