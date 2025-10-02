import React, { useState, useMemo } from 'react';
import { Button } from './ui/Button';
import { getTimetableDocRef } from '../lib/firebase';
import { days, timeSlots } from '../lib/schedulerUtils';
import { setDoc } from 'firebase/firestore';

export const TimetableDisplay = ({ timetable, faculty, rooms, isEditable = false, userId }) => {
  const [editingId, setEditingId] = useState(null);
  const [editedRoom, setEditedRoom] = useState('');

  // NOTE: This assumes that getTimetableDocRef is called in App.jsx and passed down, 
  // but since the component is not in App.jsx scope, we must retrieve the ref here.
  const getTimetableDoc = getTimetableDocRef(userId);

  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditedRoom(item.roomId);
  };

  const handleSave = async (item) => {
    const newTimetable = timetable.map(t => 
      t.id === item.id ? { ...t, roomId: editedRoom, roomName: rooms.find(r => r.id === editedRoom)?.name || 'N/A' } : t
    );
    try {
      await setDoc(getTimetableDoc, { classes: newTimetable });
      setEditingId(null);
    } catch (e) {
      console.error("Error updating document: ", e);
      alert('Failed to save room change.');
    }
  };

  const tableData = useMemo(() => {
    const grid = {};
    timetable.forEach(item => {
      if (!grid[item.day]) grid[item.day] = {};
      grid[item.day][item.time] = item;
    });
    return grid;
  }, [timetable]);

  const getFacultyName = (id) => faculty.find(f => f.id === id)?.name || 'N/A';
  
  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-indigo-50">
          <tr>
            <th className="p-3 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">Day</th>
            {timeSlots.map(time => (
              <th key={time} className="p-3 text-center text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                {time}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {days.map(day => (
            <tr key={day} className="hover:bg-gray-50 transition-colors">
              <td className="p-3 font-semibold text-gray-800 bg-gray-50">{day}</td>
              {timeSlots.map(time => {
                const item = tableData[day]?.[time];
                const cellKey = `${day}-${time}`;
                
                if (!item) {
                  return <td key={cellKey} className="p-3 border-l text-center text-gray-400">-</td>;
                }

                const roomColor = item.isLab ? 'bg-yellow-100' : 'bg-blue-100';

                return (
                  <td key={cellKey} className={`p-1 border-l text-sm ${roomColor}`}>
                    <div className="flex flex-col items-center justify-center p-2 rounded-lg h-24">
                      <span className="font-bold text-gray-800">{item.className}</span>
                      <span className="text-xs text-gray-600 mt-1">Room: {item.roomName}</span>
                      <span className="text-xs text-indigo-600">Prof: {getFacultyName(item.teacherId)}</span>
                      {isEditable && editingId === item.id && (
                        <div className="flex mt-1">
                          <select
                            value={editedRoom}
                            onChange={(e) => setEditedRoom(e.target.value)}
                            className="text-xs p-0.5 border rounded"
                          >
                            {rooms.map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                          <Button 
                            onClick={() => handleSave(item)} 
                            className="ml-1 px-1 py-0.5 text-xs bg-green-600 hover:bg-green-700"
                          >
                            Save
                          </Button>
                        </div>
                      )}
                      {isEditable && editingId !== item.id && (
                        <Button 
                          onClick={() => handleEdit(item)} 
                          className="mt-1 px-1 py-0.5 text-xs bg-gray-500 hover:bg-gray-600"
                        >
                          Edit Room
                          </Button>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};