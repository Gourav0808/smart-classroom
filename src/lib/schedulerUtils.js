// --- Scheduling Constants ---
export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const timeSlots = [
  '09:00-10:00', '10:00-11:00', '11:00-12:00',
  '13:00-14:00', '14:00-15:00', '15:00-16:00'
];

// --- Initial Data for Demo Setup ---
export const initialFaculty = [
  { id: 'T001', name: 'Dr. Sharma', email: 'sharma@uni.edu', subjects: ['Maths', 'Physics'] },
  { id: 'T002', name: 'Prof. Khan', email: 'khan@uni.edu', subjects: ['DSA', 'Chemistry'] },
  { id: 'T003', name: 'Ms. Lee', email: 'lee@uni.edu', subjects: ['Maths', 'DSA'] },
];

export const initialRooms = [
  { id: 'R101', name: 'Lec Hall 101', capacity: 60, isLab: false },
  { id: 'R204', name: 'Class 204', capacity: 40, isLab: false },
  { id: 'L001', name: 'Chem Lab 001', capacity: 30, isLab: true },
  { id: 'L002', name: 'CS Lab 002', capacity: 30, isLab: true },
];

export const initialConstraints = [
  { id: 1, subject: 'Maths', batch: 'A', frequency: 3, isLab: false, duration: 1 },
  { id: 2, subject: 'Physics', batch: 'A', frequency: 2, isLab: false, duration: 1 },
  { id: 3, subject: 'Chemistry', batch: 'A', frequency: 2, isLab: true, duration: 1 },
  { id: 4, subject: 'DSA', batch: 'A', frequency: 4, isLab: false, duration: 1 },
];


/**
 * Generates a mock schedule using a greedy algorithm with conflict detection.
 * NOTE: This is a simplified simulation of the AI/algorithm step.
 */
export const generateSchedule = (faculty, rooms, constraints) => {
  const result = [];
  const requiredClasses = constraints.flatMap(c => 
    Array(c.frequency).fill().map((_, i) => ({ 
      subject: c.subject, 
      batch: c.batch,
      duration: c.duration,
      isLab: c.isLab
    }))
  );

  let conflictCount = 0;

  for (const requiredClass of requiredClasses) {
    let assigned = false;

    const availableTeachers = faculty.filter(t => t.subjects.includes(requiredClass.subject));
    if (availableTeachers.length === 0) continue; 

    const availableRooms = rooms.filter(r => requiredClass.isLab ? r.isLab : !r.isLab);
    if (availableRooms.length === 0) continue; 

    // Try to find a valid slot
    for (const day of days) {
      for (const time of timeSlots) {
        if (assigned) break;
        
        const teacher = availableTeachers[Math.floor(Math.random() * availableTeachers.length)];
        const room = availableRooms[Math.floor(Math.random() * availableRooms.length)];

        // Hard Constraint Check: Room or Teacher is busy
        const roomConflict = result.some(item => 
          item.day === day && item.time === time && item.roomId === room.id
        );
        const teacherConflict = result.some(item => 
          item.day === day && item.time === time && item.teacherId === teacher.id
        );

        if (!roomConflict && !teacherConflict) {
          result.push({
            id: Math.random().toString(36).substring(7),
            day,
            time,
            className: `${requiredClass.subject} (${requiredClass.batch})`,
            roomId: room.id,
            roomName: room.name,
            teacherId: teacher.id,
            teacherName: teacher.name,
            isLab: requiredClass.isLab
          });
          assigned = true;
        } else {
          conflictCount++;
        }
      }
      if (assigned) break;
    }
  }
  return result;
};
