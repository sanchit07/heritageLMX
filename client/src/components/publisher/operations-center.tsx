import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle, Clock, Settings, Users, Wrench, MapPin, Activity, Phone, Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface SystemAlert {
  id: string;
  type: 'Critical' | 'Warning' | 'Info';
  title: string;
  description: string;
  location: string;
  timestamp: string;
  status: 'Active' | 'Acknowledged' | 'Resolved';
  assignedTo?: string;
}

interface MaintenanceTask {
  id: string;
  type: 'Scheduled' | 'Emergency' | 'Preventive';
  title: string;
  location: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed';
  assignedTechnician: string;
  scheduledDate: string;
  estimatedDuration: string;
}

interface TechnicianStatus {
  id: string;
  name: string;
  status: 'Available' | 'On Site' | 'Traveling' | 'Off Duty';
  currentLocation: string;
  tasksCompleted: number;
  tasksActive: number;
  lastUpdate: string;
}

interface ComplianceItem {
  id: string;
  type: 'Safety' | 'Regulatory' | 'Content' | 'Environmental';
  title: string;
  market: string;
  status: 'Compliant' | 'Action Required' | 'Under Review';
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
}

export default function OperationsCenter() {
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Fetch system alerts
  const { data: alerts } = useQuery<SystemAlert[]>({
    queryKey: ['/api/publisher/operations/alerts'],
    queryFn: () => fetch('/api/publisher/operations/alerts').then(res => res.json()),
    refetchInterval: 30000,
  });

  // Fetch maintenance tasks
  const { data: maintenanceTasks } = useQuery<MaintenanceTask[]>({
    queryKey: ['/api/publisher/operations/maintenance'],
    queryFn: () => fetch('/api/publisher/operations/maintenance').then(res => res.json()),
  });

  // Fetch technician status
  const { data: technicians } = useQuery<TechnicianStatus[]>({
    queryKey: ['/api/publisher/operations/technicians'],
    queryFn: () => fetch('/api/publisher/operations/technicians').then(res => res.json()),
    refetchInterval: 60000,
  });

  // Fetch compliance items
  const { data: compliance } = useQuery<ComplianceItem[]>({
    queryKey: ['/api/publisher/operations/compliance'],
    queryFn: () => fetch('/api/publisher/operations/compliance').then(res => res.json()),
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'Critical': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'Warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'Info': return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getAlertBadgeColor = (type: string) => {
    switch (type) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'Warning': return 'bg-yellow-100 text-yellow-800';
      case 'Info': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Active':
      case 'Available':
      case 'Compliant':
        return 'bg-green-100 text-green-800';
      case 'Acknowledged':
      case 'In Progress':
      case 'On Site':
      case 'Under Review':
        return 'bg-blue-100 text-blue-800';
      case 'Resolved':
      case 'Completed':
        return 'bg-gray-100 text-gray-800';
      case 'Action Required':
        return 'bg-red-100 text-red-800';
      case 'Traveling':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const criticalAlerts = alerts?.filter(a => a.type === 'Critical' && a.status === 'Active').length || 0;
  const activeMaintenance = maintenanceTasks?.filter(t => t.status === 'In Progress').length || 0;
  const availableTechnicians = technicians?.filter(t => t.status === 'Available').length || 0;
  const complianceIssues = compliance?.filter(c => c.status === 'Action Required').length || 0;

  return (
    <div className="space-y-6">
      {/* Operations Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{criticalAlerts}</div>
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Maintenance</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{activeMaintenance}</div>
            <p className="text-xs text-muted-foreground">
              Tasks in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Technicians</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{availableTechnicians}</div>
            <p className="text-xs text-muted-foreground">
              Ready for dispatch
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Issues</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{complianceIssues}</div>
            <p className="text-xs text-muted-foreground">
              Action required
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="alerts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="alerts">System Alerts</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="technicians">Workforce</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>System Alerts & Monitoring</CardTitle>
                <div className="flex items-center space-x-2">
                  <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="Warning">Warning</SelectItem>
                      <SelectItem value="Info">Info</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts?.map((alert) => (
                  <div key={alert.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold">{alert.title}</h3>
                        <Badge className={getAlertBadgeColor(alert.type)}>{alert.type}</Badge>
                        <Badge className={getStatusBadgeColor(alert.status)}>{alert.status}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {alert.location}
                        </span>
                        <span>{formatDateTime(alert.timestamp)}</span>
                        {alert.assignedTo && (
                          <span className="flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            {alert.assignedTo}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {alert.status === 'Active' && (
                        <Button size="sm" variant="outline">
                          Acknowledge
                        </Button>
                      )}
                      <Button size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Maintenance Management</CardTitle>
                <Button size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Maintenance
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Task</th>
                      <th className="text-left p-3">Type</th>
                      <th className="text-left p-3">Location</th>
                      <th className="text-left p-3">Priority</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-left p-3">Technician</th>
                      <th className="text-left p-3">Scheduled</th>
                      <th className="text-right p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {maintenanceTasks?.map((task) => (
                      <tr key={task.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">
                          <div className="font-medium">{task.title}</div>
                          <div className="text-sm text-gray-500">Est. {task.estimatedDuration}</div>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline">{task.type}</Badge>
                        </td>
                        <td className="p-3">{task.location}</td>
                        <td className="p-3">
                          <Badge className={getPriorityBadgeColor(task.priority)}>{task.priority}</Badge>
                        </td>
                        <td className="p-3">
                          <Badge className={getStatusBadgeColor(task.status)}>{task.status}</Badge>
                        </td>
                        <td className="p-3">{task.assignedTechnician}</td>
                        <td className="p-3 text-sm">{formatDateTime(task.scheduledDate)}</td>
                        <td className="p-3 text-right">
                          <Button variant="outline" size="sm">
                            Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="technicians">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Technician Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {technicians?.map((tech) => (
                    <div key={tech.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          tech.status === 'Available' ? 'bg-green-500' :
                          tech.status === 'On Site' ? 'bg-blue-500' :
                          tech.status === 'Traveling' ? 'bg-yellow-500' :
                          'bg-gray-500'
                        }`}></div>
                        <div>
                          <h4 className="font-medium">{tech.name}</h4>
                          <p className="text-sm text-gray-600">{tech.currentLocation}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusBadgeColor(tech.status)}>{tech.status}</Badge>
                        <div className="text-xs text-gray-500 mt-1">
                          {tech.tasksCompleted} completed, {tech.tasksActive} active
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dispatch Center</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{availableTechnicians}</div>
                      <div className="text-sm text-green-700">Available</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{activeMaintenance}</div>
                      <div className="text-sm text-blue-700">Dispatched</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button className="w-full">
                      <Phone className="h-4 w-4 mr-2" />
                      Emergency Dispatch
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Users className="h-4 w-4 mr-2" />
                      View All Technicians
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Calendar className="h-4 w-4 mr-2" />
                      Shift Planning
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance">
          <Card>
            <CardHeader>
              <CardTitle>Regulatory Compliance Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {compliance?.map((item) => (
                  <div key={item.id} className="flex items-start justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold">{item.title}</h3>
                        <Badge variant="outline">{item.type}</Badge>
                        <Badge className={getPriorityBadgeColor(item.priority)}>{item.priority}</Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>{item.market}</span>
                        <span>Due: {formatDateTime(item.dueDate)}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className={getStatusBadgeColor(item.status)}>{item.status}</Badge>
                      <Button size="sm" variant="outline">
                        Review
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}