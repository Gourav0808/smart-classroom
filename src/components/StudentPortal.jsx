import React from 'react';
import { Card, CardContent, CardTitle } from './ui/card';
import { TimetableDisplay } from './TimetableDisplay';
import { Grid, Zap, Bell, AlertTriangle } from 'lucide-react';

export const StudentPortal = ({ timetable, facultyData, notifications, userRole }) => {
  const studentSchedule = timetable.filter(item => item.className.includes(userRole.split(' ')[1])); 

  const recentNotifications = notifications.filter(n => n.type !== 'absence').slice(0, 3);
  const urgentNotifications = notifications.filter(n => n.type === 'reschedule').slice(0, 2);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <Card className="h-full">
            <div className="p-4 border-b flex items-center space-x-3 bg-white">
                <Grid className="w-5 h-5 text-indigo-500" />
                <CardTitle>{`My Timetable: ${userRole.split(' ')[1]}`}</CardTitle>
            </div>
          <CardContent>
            <TimetableDisplay timetable={studentSchedule} faculty={facultyData} rooms={[]} isEditable={false} userId={''} />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-8 lg:col-span-1">
        <Card className="shadow-xl">
            <div className="p-4 border-b flex items-center space-x-3 bg-red-100">
                <Zap className="w-5 h-5 text-red-700" />
                <CardTitle className="text-red-700">Urgent Reschedules</CardTitle>
            </div>
          <CardContent>
            {urgentNotifications.length > 0 ? (
              <ul className="space-y-2">
                {urgentNotifications.map((n, i) => (
                  <li key={i} className="text-sm font-medium text-red-800">
                    <AlertTriangle className="inline w-4 h-4 mr-2" />
                    {n.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No urgent changes right now. All clear!</p>
            )}
          </CardContent>
        </Card>
        
        <Card>
            <div className="p-4 border-b flex items-center space-x-3 bg-white">
                <Bell className="w-5 h-5 text-indigo-500" />
                <CardTitle>General Notifications</CardTitle>
            </div>
          <CardContent>
            <ul className="space-y-2">
              {recentNotifications.length > 0 ? (
                recentNotifications.map((n, i) => (
                  <li key={i} className="text-sm text-gray-700 border-b pb-1 last:border-b-0">
                    {n.message}
                  </li>
                ))
              ) : (
                <p className="text-sm text-gray-500">No new announcements.</p>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
