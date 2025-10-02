import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { onSnapshot, setDoc, doc, deleteDoc } from 'firebase/firestore';
import { User, Settings, Calendar, BarChart2, LogOut } from 'lucide-react';

import { auth, getFacultyCollectionRef, getRoomCollectionRef, getTimetableDocRef, getNotificationCollectionRef, authenticateUser } from '../lib/firebase';
import { generateSchedule, days, initialFaculty, initialRooms, initialConstraints } from '../lib/schedulerUtils';

import { AdminDashboard } from '../components/AdminDashboard';
import { FacultyPortal } from '../components/FacultyPortal';
import { StudentPortal } from '../components/StudentPortal';

export default function App() {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null); // 'Admin', 'Faculty [ID]', 'Student [Batch]'
  
  // Data State
  const [facultyData, setFacultyData] = useState([]);
  const [roomsData, setRoomsData] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [constraints, setConstraints] = useState(initialConstraints);


  // --- AUTHENTICATION & INITIAL SETUP EFFECT ---
  useEffect(() => {
    authenticateUser();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        
        // --- MOCK ROLE ASSIGNMENT BASED ON USER ID ---
        if (user.uid === 'admin-id') { 
          setUserRole('Admin');
        } else if (user.uid === 'T001') {
          setUserRole('Faculty T001');
        } else if (user.uid === 'T002') {
          setUserRole('Faculty T002');
        } else {
          setUserRole('Student Batch A'); // Default student
        }
        
        // Ensure initial data is set up if necessary
        const facultyRef = getFacultyCollectionRef(user.uid);
        const roomsRef = getRoomCollectionRef(user.uid);
        
        // Initialize demo data in Firestore (using merge: true to avoid overwriting)
        await Promise.all([
            setDoc(doc(facultyRef, 'T001'), initialFaculty[0], { merge: true }),
            setDoc(doc(facultyRef, 'T002'), initialFaculty[1], { merge: true }),
            setDoc(doc(roomsRef, 'R101'), initialRooms[0], { merge: true }),
            setDoc(doc(roomsRef, 'R204'), initialRooms[1], { merge: true }),
            setDoc(doc(roomsRef, 'L001'), initialRooms[2], { merge: true }),
        ]);

      } else {
        setUserId(null);
        setUserRole(null);
      }
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // --- FIRESTORE LISTENERS EFFECT (Real-time data synchronization) ---
  useEffect(() => {
    if (!isAuthReady || !userId) return;

    const unsubFaculty = onSnapshot(getFacultyCollectionRef(userId), (snapshot) => {
      setFacultyData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubRooms = onSnapshot(getRoomCollectionRef(userId), (snapshot) => {
      setRoomsData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubTimetable = onSnapshot(getTimetableDocRef(userId), (docSnapshot) => {
      if (docSnapshot.exists()) {
        setTimetable(docSnapshot.data().classes || []);
      } else {
        setTimetable([]);
      }
    });

    const unsubNotifications = onSnapshot(getNotificationCollectionRef(userId), (snapshot) => {
        setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubFaculty();
      unsubRooms();
      unsubTimetable();
      unsubNotifications();
    };
  }, [isAuthReady, userId]);

  // --- HANDLER FUNCTIONS ---

  const handleGenerateSchedule = useCallback(async () => {
    if (facultyData.length === 0 || roomsData.length === 0 || constraints.length === 0) {
        alert('Please ensure Faculty, Rooms, and Constraints are set up before generating the schedule.');
        return;
    }
    
    // 1. Run the simulated AI/Greedy algorithm
    const newSchedule = generateSchedule(facultyData, roomsData, constraints);
    
    // 2. Save the new schedule to Firestore
    try {
        await setDoc(getTimetableDocRef(userId), { classes: newSchedule, lastUpdated: new Date().toISOString() });
        // 3. Send a general notification
        await setDoc(doc(getNotificationCollectionRef(userId)), {
            type: 'update',
            message: `New weekly timetable generated and published! Check the Timetable tab.`,
            timestamp: new Date().toISOString()
        });
        console.log("Schedule generated and saved.");

    } catch (e) {
        console.error("Error saving schedule: ", e);
        alert('Failed to generate and save schedule.');
    }
  }, [userId, facultyData, roomsData, constraints]);
  
  const updateAbsenceStatus = async (facultyId, facultyName) => {
    try {
        const existingAbsence = notifications.find(n => n.type === 'absence' && n.facultyId === facultyId && n.status === 'pending');
        if (existingAbsence) return;

        await setDoc(doc(getNotificationCollectionRef(userId)), {
            type: 'absence',
            facultyId: facultyId,
            facultyName: facultyName,
            message: `${facultyName} has reported ABSENT today. Rescheduling required.`,
            status: 'pending',
            timestamp: new Date().toISOString()
        });
    } catch (e) {
        console.error("Error reporting absence: ", e);
        alert('Failed to report absence.');
    }
  };
  
  const handleApproveAbsence = async (notification) => {
      const currentDay = days[new Date().getDay() - 1]; 
      
      const updatedTimetable = timetable.filter(item => 
          !(item.teacherId === notification.facultyId && item.day === currentDay)
      );

      try {
          await setDoc(getTimetableDocRef(userId), { classes: updatedTimetable, lastUpdated: new Date().toISOString() });
          
          await deleteDoc(doc(getNotificationCollectionRef(userId), notification.id));

          await setDoc(doc(getNotificationCollectionRef(userId)), {
              type: 'reschedule',
              message: `URGENT: Classes with ${notification.facultyName} today have been cancelled or rescheduled. Check updated timetable.`,
              timestamp: new Date().toISOString()
          });
          
          alert(`Classes for ${notification.facultyName} successfully removed from today's schedule. Students notified.`);
      } catch (e) {
          console.error("Error approving absence: ", e);
          alert('Failed to approve absence and reschedule.');
      }
  };


  const renderPortal = () => {
    if (!isAuthReady) {
      return (
        <div className="flex justify-center items-center min-h-screen bg-slate-100">
            <p className="text-xl text-indigo-700">Connecting to database and authenticating...</p>
        </div>
      );
    }
    
    if (!userRole) {
      return (
        <div className="flex justify-center items-center min-h-screen bg-slate-100">
            <p className="text-xl text-red-700">Authentication failed or user role not assigned.</p>
        </div>
      );
    }

    const [role, id] = userRole.split(' ');

    switch (role) {
      case 'Admin':
        return <AdminDashboard userId={userId} facultyData={facultyData} roomsData={roomsData} timetable={timetable} notifications={notifications} handleGenerateSchedule={handleGenerateSchedule} handleApproveAbsence={handleApproveAbsence} />;
      case 'Faculty':
        return <FacultyPortal userId={id} facultyData={facultyData} timetable={timetable} notifications={notifications} updateAbsenceStatus={updateAbsenceStatus} />;
      case 'Student':
        return <StudentPortal userRole={userRole} timetable={timetable} facultyData={facultyData} notifications={notifications} />;
      default:
        return <p>Invalid user role: {userRole}</p>;
    }
  };

  const navItems = [
    { role: 'Admin', name: 'Admin Dashboard', icon: Settings },
    { role: 'Faculty', name: 'My Schedule', icon: User },
    { role: 'Student', name: 'My Timetable', icon: Calendar },
    { name: 'Analytics', icon: BarChart2, onClick: () => alert('Analytics coming soon!') }
  ];

  const NavLink = ({ children, icon: Icon, active = false, onClick }) => (
    <a
      href="#"
      onClick={onClick}
      className={`flex items-center space-x-3 p-3 rounded-xl transition-all ${
        active ? 'bg-indigo-100 text-indigo-700 font-semibold' : 'text-gray-600 hover:bg-gray-100 hover:text-indigo-600'
      }`}
    >
      {Icon && <Icon className="w-5 h-5" />}
      <span>{children}</span>
    </a>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Header */}
      <header className="flex justify-between items-center px-8 py-4 bg-white shadow-md border-b">
        <div className="flex items-center space-x-3">
          {/* Simple SVG Logo */}
          <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-2xl font-extrabold text-indigo-700 tracking-wider">
            Smart Scheduler
          </h1>
        </div>
        
        {/* Navigation - Simplified */}
        <nav className="hidden md:flex items-center space-x-6">
          {navItems.map((item, index) => {
            if (item.role && !userRole?.includes(item.role)) return null;
            return <NavLink key={index} icon={item.icon} onClick={item.onClick}>{item.name}</NavLink>;
          })}
        </nav>

        {/* Profile/Role Indicator */}
        <div className="flex items-center space-x-2 p-2 rounded-full bg-indigo-50 text-indigo-700 font-semibold shadow-inner">
          <User className="w-5 h-5" />
          <span className="text-sm">{userRole || 'Loading...'}</span>
          <LogOut className="w-4 h-4 ml-2 text-red-500 cursor-pointer hover:text-red-700" onClick={() => {
              // Mock sign out for demo
              auth.signOut();
              setUserRole(null);
              setUserId(null);
          }} />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        {renderPortal()}
      </main>

      {/* Footer */}
      <footer className="bg-gray-200 text-center py-4 text-sm text-gray-600 border-t border-gray-300">
        © 2025 Smart Classroom Scheduler | Project SIH 2025
      </footer>
    </div>
  );
}
export default function App() {
  // ... content
}