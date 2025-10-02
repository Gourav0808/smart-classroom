import React from 'react';
import { Card, CardContent, CardTitle } from './ui/card';
import { Button } from './ui/Button';
import { TimetableDisplay } from './TimetableDisplay';
import { Calendar, AlertTriangle, Clock, Send } from 'lucide-react';
import { days } from '../lib/schedulerUtils';

export const FacultyPortal = ({ userId, facultyData, timetable, notifications, updateAbsenceStatus }) => {
  const faculty = facultyData.find(f => f.id === userId) || { id: userId, name: 'Unknown Faculty', subjects: [] };
  const facultySchedule = timetable.filter(item => item.teacherId === userId);
  const isAbsent = notifications.some(n => n.type === 'absence' && n.facultyId === userId && n.status === 'pending');

  const upcomingClasses = facultySchedule.filter(item => {
    // Mock date check
    const today = new Date().getDay();
    return days.indexOf(item.day) + 1 === today && item.time > new Date().toTimeString().slice(0, 5);
  }).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <Card className="h-full">
            <div className="p-4 border-b flex items-center space-x-3 bg-white">
                <Calendar className="w-5 h-5 text-indigo-500" />
                <CardTitle>{`My Weekly Schedule: ${faculty.name}`}</CardTitle>
            </div>
          <CardContent>
            <TimetableDisplay timetable={facultySchedule} faculty={facultyData} rooms={[]} isEditable={false} userId={userId} />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-8 lg:col-span-1">
        <Card>
            <div className={`p-4 border-b flex items-center space-x-3 ${isAbsent ? 'bg-red-100' : 'bg-green-100'}`}>
                <AlertTriangle className="w-5 h-5 text-indigo-500" />
                <CardTitle className={isAbsent ? 'text-red-700' : 'text-indigo-700'}>Absence & Rescheduling</CardTitle>
            </div>
          <CardContent>
            {isAbsent ? (
              <div className="text-red-700 font-medium">
                Absence reported. Awaiting Admin confirmation and replacement scheduling.
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-700">You are currently marked as present.</p>
                <Button 
                  onClick={() => updateAbsenceStatus(faculty.id, faculty.name)}
                  className="bg-red-500 hover:bg-red-600"
                  icon={Send}
                >
                  Report Absence Today
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
            <div className="p-4 border-b flex items-center space-x-3 bg-white">
                <Clock className="w-5 h-5 text-indigo-500" />
                <CardTitle>Upcoming Class</CardTitle>
            </div>
          <CardContent>
            {upcomingClasses.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xl font-bold text-indigo-600">{upcomingClasses[0].className}</p>
                <p className="text-sm">Time: {upcomingClasses[0].time}</p>
                <p className="text-sm">Room: <span className="font-medium">{upcomingClasses[0].roomName}</span></p>
              </div>
            ) : (
              <p className="text-gray-500">No more classes scheduled for today.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
