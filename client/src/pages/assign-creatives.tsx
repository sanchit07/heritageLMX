import { useState } from "react";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Search,
  Edit,
  Download,
  Play,
  Check,
  X as XIcon,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye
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
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedCreative, setSelectedCreative] = useState<Creative | null>(null);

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
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Assign Creatives</h1>
              <p className="text-sm text-gray-500">Distribute planned ad plays among your creatives for each schedule</p>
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
        </div>

        {/* Summary Section */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalInventories}</div>
              <div className="text-sm text-gray-600">Total Inventories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{totalSchedules}</div>
              <div className="text-sm text-gray-600">Total Schedules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{totalPlannedAdPlays.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Planned Ad Plays</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{totalCreativesUploaded}</div>
              <div className="text-sm text-gray-600">Total Creatives Uploaded</div>
            </div>
          </div>
        </div>

        {/* Single Validation Alert */}
        {!overallValidation.isAllComplete && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-4">
            <Alert variant="destructive" className="bg-white border-red-300">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-red-800 mb-1">
                      Creative assignments incomplete
                    </div>
                    <div className="text-sm text-red-700">
                      {overallValidation.underAllocated > 0 && `${overallValidation.underAllocated} under-allocated, `}
                      {overallValidation.overAllocated > 0 && `${overallValidation.overAllocated} over-allocated, `}
                      {totalAssignedPlays.toLocaleString()} / {totalPlannedAdPlays.toLocaleString()} ad plays assigned
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-red-700 border-red-300 hover:bg-red-100"
                    onClick={() => setShowCalendarView(true)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          </div>
        )}

        {overallValidation.isAllComplete && (
          <div className="bg-green-50 border-b border-green-200 px-6 py-4">
            <Alert className="bg-white border-green-300">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Creative assignments are complete! All schedules have been properly allocated.
              </AlertDescription>
            </Alert>
          </div>
        )}

        <div className="flex-1 overflow-auto p-6 max-w-7xl mx-auto">
          {/* Search and Add New Creative */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search assigned creatives..." 
                className="pl-10"
              />
            </div>
            <Button 
              onClick={() => setLocation("/campaigns/assign-creatives/new")}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Assign New Creative
            </Button>
          </div>

          {/* Assigned Creatives List */}
          <div className="bg-white border rounded-lg">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold">Assigned Creatives</h2>
              <p className="text-sm text-gray-600">{mockCreatives.length} creatives assigned to this campaign</p>
            </div>

            <div className="divide-y divide-gray-200">
              {mockCreatives.map((creative, index) => {
                const assignedInventories = Math.floor(Math.random() * 3) + 1;
                const assignedDate = new Date(2025, 5, 10 + index);
                const sovPercentage = [15, 25, 10, 30][index] || 20;
                const adPlays = [1500, 2800, 800, 3200][index] || 1000;
                
                return (
                  <div key={creative.id} className="p-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-gray-900">{creative.name}</h3>
                          <Badge variant={
                            creative.status === 'approved' ? 'default' : 
                            creative.status === 'pending' ? 'secondary' : 'destructive'
                          }>
                            {creative.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {creative.format}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-1">
                          ID: {creative.id}
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Resolution:</span>
                            <div className="font-medium">{creative.size || '1920x1080'}</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Duration:</span>
                            <div className="font-medium">{creative.duration ? `${creative.duration}s` : '30s'}</div>
                          </div>
                          <div>
                            <span className="text-gray-500">SOV%:</span>
                            <div className="font-medium">{sovPercentage}%</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Inventories:</span>
                            <div className="font-medium">{assignedInventories}</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                          <div>
                            <span className="text-gray-500">Ad Plays:</span>
                            <div className="font-medium">{adPlays.toLocaleString()}</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Assigned by:</span>
                            <div className="font-medium">John Doe</div>
                            <div className="text-xs text-gray-500">{assignedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-6">
                        <Button variant="outline" size="sm">
                          <Play className="w-4 h-4 mr-1" />
                          Preview
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setShowEditDialog(true)}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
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

      {/* Edit Creative Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>Edit Creative</DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            <div className="space-y-6">
              {/* Creative Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Creative Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Name:</span>
                    <div className="font-medium">Summer Campaign Video 01</div>
                  </div>
                  <div>
                    <span className="text-gray-500">ID:</span>
                    <div className="font-medium">CRE-001</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Resolution:</span>
                    <div className="font-medium">1920x1080</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>
                    <div className="font-medium">30s</div>
                  </div>
                </div>
              </div>

              {/* Schedule Configuration */}
              <div className="space-y-4">
                <h3 className="font-medium">Schedule Configuration</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Date</label>
                    <Input type="date" defaultValue="2025-06-15" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Date</label>
                    <Input type="date" defaultValue="2025-06-30" />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Time</label>
                    <Input type="time" defaultValue="06:00" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Time</label>
                    <Input type="time" defaultValue="22:00" />
                  </div>
                </div>
              </div>

              {/* Signal Configuration */}
              <div className="space-y-4">
                <h3 className="font-medium">Signal & Rules Configuration</h3>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Signal Type</label>
                  <Select defaultValue="auto">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto Signal</SelectItem>
                      <SelectItem value="manual">Manual Signal</SelectItem>
                      <SelectItem value="triggered">Triggered Signal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Playback Rules</label>
                  <Select defaultValue="standard">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard Rotation</SelectItem>
                      <SelectItem value="priority">Priority Playback</SelectItem>
                      <SelectItem value="conditional">Conditional Rules</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-4 border-t">
                <Button variant="outline" className="flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Preview Creative
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download
                </Button>
                <div className="flex-1"></div>
                <Button variant="outline" className="flex items-center gap-2 text-red-600 hover:text-red-700">
                  <XIcon className="w-4 h-4" />
                  Reject
                </Button>
                <Button className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Approve
                </Button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}