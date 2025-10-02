import React from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/Button';
import { TimetableDisplay } from './TimetableDisplay';
import { BarChart2, BookOpen, AlertTriangle, Settings, RefreshCw, User, Home, Calendar } from 'lucide-react';
import { days, timeSlots } from '../lib/schedulerUtils';

export const AdminDashboard = ({ 
  userId, 
  facultyData, 
  roomsData, 
  timetable, 
  notifications, 
  handleGenerateSchedule,
  handleApproveAbsence 
}) => {
  const pendingAbsences = notifications.filter(n => n.type === 'absence' && n.status === 'pending');
  const totalSlots = days.length * timeSlots.length * roomsData.length;
  const utilization = totalSlots > 0 ? (timetable.length / totalSlots) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Analytics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-xl">
            <div className="p-4 border-b flex items-center space-x-3 bg-green-50">
                <BarChart2 className="w-5 h-5 text-green-700" />
                <CardTitle>Current Utilization</CardTitle>
            </div>
            <CardContent>
                <p className="text-3xl font-bold text-green-700">{utilization.toFixed(1)}%</p>
                <p className="text-sm text-gray-500 mt-1">Classroom Slot Utilization</p>
            </CardContent>
        </Card>
        
        <Card className="shadow-xl">
             <div className="p-4 border-b flex items-center space-x-3 bg-blue-50">
                <BookOpen className="w-5 h-5 text-blue-700" />
                <CardTitle>Total Classes</CardTitle>
            </div>
            <CardContent>
                <p className="text-3xl font-bold text-blue-700">{timetable.length}</p>
                <p className="text-sm text-gray-500 mt-1">Slots Assigned</p>
            </CardContent>
        </Card>

        <Card className="shadow-xl">
            <div className="p-4 border-b flex items-center space-x-3 bg-red-50">
                <AlertTriangle className="w-5 h-5 text-red-700" />
                <CardTitle>Pending Absences</CardTitle>
            </div>
            <CardContent>
                <p className="text-3xl font-bold text-red-700">{pendingAbsences.length}</p>
                <p className="text-sm text-gray-500 mt-1">Needs Rescheduling</p>
            </CardContent>
        </Card>
      </div>

      {/* Rescheduling Panel */}
      {pendingAbsences.length > 0 && (
        <Card className="shadow-xl">
            <div className="p-4 border-b flex items-center space-x-3 bg-red-200">
                <AlertTriangle className="w-5 h-5 text-red-800" />
                <CardTitle className="text-red-800">Urgent Rescheduling Required</CardTitle>
            </div>
          <CardContent>
            <div className="space-y-4">
              {pendingAbsences.map(n => (
                <div key={n.id} className="flex justify-between items-center p-3 bg-white border rounded-lg">
                  <p className="font-medium text-gray-800">Faculty {n.facultyName} is ABSENT TODAY.</p>
                  <Button 
                    onClick={() => handleApproveAbsence(n)}
                    className="bg-yellow-600 hover:bg-yellow-700"
                  >
                    Find Replacement
                  </Button>
                </div>
              ))}
              <div className="text-sm text-red-600">
                  A new schedule must be generated or manual replacements assigned.
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timetable Generation and Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Management Panel */}
        <Card className="lg:col-span-1 shadow-xl">
            <div className="p-4 border-b flex items-center space-x-3 bg-white">
                <Settings className="w-5 h-5 text-indigo-500" />
                <CardTitle>Scheduler Controls</CardTitle>
            </div>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">Manage essential data and generate the optimized timetable.</p>
            <div className="space-y-3">
              <Button 
                onClick={handleGenerateSchedule}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                icon={RefreshCw}
              >
                Generate New Timetable (AI)
              </Button>
              <Button className="w-full bg-gray-500 hover:bg-gray-600" icon={User}>
                Manage Faculty ({facultyData.length})
              </Button>
              <Button className="w-full bg-gray-500 hover:bg-gray-600" icon={Home}>
                Manage Rooms ({roomsData.length})
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Live Timetable Display */}
        <div className="lg:col-span-2">
            <Card className="shadow-xl">
                <div className="p-4 border-b flex items-center space-x-3 bg-white">
                    <Calendar className="w-5 h-5 text-indigo-500" />
                    <CardTitle>Live Timetable (Admin Edit)</CardTitle>
                </div>
                <CardContent>
                    <TimetableDisplay timetable={timetable} faculty={facultyData} rooms={roomsData} isEditable={true} userId={userId} />
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
};
