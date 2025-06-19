import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Calendar, Clock, Users, TrendingUp } from "lucide-react";

interface SOVConflictDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conflictData: {
    hasConflict: boolean;
    totalExistingSOV: number;
    availableSOV: number;
    requestedSOV: number;
    excessSOV: number;
    affectedCampaigns: Array<{
      id: string;
      campaignName: string;
      startDate: string;
      endDate: string;
      timeSlots: string[];
      days: string[];
      sovPercentage: number;
      status: 'confirmed' | 'pending';
    }>;
    canProceedWithRoadblock: boolean;
    suggestions: string[];
  };
  siteName: string;
  onProceedWithRoadblock: () => void;
  onCancel: () => void;
  onAdjustSchedule: () => void;
}

export function SOVConflictDialog({
  open,
  onOpenChange,
  conflictData,
  siteName,
  onProceedWithRoadblock,
  onCancel,
  onAdjustSchedule
}: SOVConflictDialogProps) {
  if (!conflictData || !conflictData.hasConflict) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            SOV Overbooking Detected - {siteName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Conflict Summary */}
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-800 text-lg">Booking Conflict Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-red-600">{conflictData.totalExistingSOV}%</div>
                  <div className="text-sm text-gray-600">Already Booked</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">{conflictData.requestedSOV}%</div>
                  <div className="text-sm text-gray-600">You Want</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{conflictData.availableSOV}%</div>
                  <div className="text-sm text-gray-600">Available</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">+{conflictData.excessSOV}%</div>
                  <div className="text-sm text-gray-600">Overbooking</div>
                </div>
              </div>
              
              {/* SOV Bar Visualization */}
              <div className="mt-4">
                <div className="text-sm font-medium mb-2">Share of Voice Breakdown</div>
                <div className="flex h-6 bg-gray-200 rounded overflow-hidden">
                  <div 
                    className="bg-orange-500 flex items-center justify-center text-xs text-white font-medium"
                    style={{ width: `${conflictData.totalExistingSOV}%` }}
                  >
                    {conflictData.totalExistingSOV}% Booked
                  </div>
                  <div 
                    className="bg-red-500 flex items-center justify-center text-xs text-white font-medium"
                    style={{ width: `${Math.min(conflictData.requestedSOV, 100 - conflictData.totalExistingSOV)}%` }}
                  >
                    {conflictData.requestedSOV}% Requested
                  </div>
                  {conflictData.excessSOV > 0 && (
                    <div 
                      className="bg-red-700 flex items-center justify-center text-xs text-white font-medium animate-pulse"
                      style={{ width: `${conflictData.excessSOV}%` }}
                    >
                      +{conflictData.excessSOV}% Over
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Affected Campaigns */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Affected Campaigns ({conflictData.affectedCampaigns.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {conflictData.affectedCampaigns.map((campaign) => (
                  <div key={campaign.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{campaign.campaignName}</span>
                        <Badge variant={campaign.status === 'confirmed' ? 'default' : 'secondary'}>
                          {campaign.status}
                        </Badge>
                      </div>
                      <div className="text-sm font-medium text-red-600">
                        {campaign.sovPercentage}% SOV
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {campaign.startDate} to {campaign.endDate}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {campaign.timeSlots.join(', ')}
                      </div>
                      <div>
                        Days: {campaign.days.join(', ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Suggestions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Resolution Options
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {conflictData.suggestions.map((suggestion, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-medium mt-0.5">
                      {index + 1}
                    </div>
                    <span className="text-sm">{suggestion}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={onCancel}>
              Cancel Booking
            </Button>
            
            <div className="flex gap-3">
              <Button variant="outline" onClick={onAdjustSchedule}>
                Adjust Schedule
              </Button>
              
              {conflictData.canProceedWithRoadblock && (
                <Button 
                  onClick={onProceedWithRoadblock}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Enable Roadblock & Override
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}