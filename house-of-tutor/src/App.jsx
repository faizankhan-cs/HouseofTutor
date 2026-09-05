import React, { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import "./App.css";

import AppLayout from "./components/AppLayout";
import Login from "./screens/LoginScreens/Login";
import RoleSelect from "./screens/LoginScreens/RoleSelect";
import StudentSignup from "./screens/LoginScreens/StudentSignup";
import TeacherSignup from "./screens/LoginScreens/TeacherSignup";
import PinLocation from "./screens/LoginScreens/PinLocation";
import AdminDashboard from "./screens/AdminScreens/AdminDashboard";
import AdminTeacher from "./screens/AdminScreens/AdminTeacher";
import AdminStudent from "./screens/AdminScreens/AdminStudent";
import AdminSubject from "./screens/AdminScreens/AdminSubject";
import AdminAllClasses from "./screens/AdminScreens/AdminAllClasses";
import AdminBlockList from "./screens/AdminScreens/AdminBlockList";
import AdminBlockedStudents from "./screens/AdminScreens/AdminBlockedStudents";
import AdminFeedback from "./screens/AdminScreens/AdminFeedback";
import AdminTutorDetail from "./screens/AdminScreens/AdminTutorDetail";
import AdminTutorCourses from "./screens/AdminScreens/AdminTutorCourses";
import TeacherDashboard from "./screens/TeacherScreens/TeacherDashboard";
import TeacherRequest from "./screens/TeacherScreens/TeacherRequest";
import TeacherTodayClass from "./screens/TeacherScreens/TeacherTodayClass";
import TeacherAddSubject from "./screens/TeacherScreens/TeacherAddSubject";
import TeacherAllClasses from "./screens/TeacherScreens/TeacherAllClasses";
import TeacherFeedback from "./screens/TeacherScreens/TeacherFeedback";
import TeacherProfile from "./screens/TeacherScreens/TeacherProfile";
import TeacherNotifications from "./screens/TeacherScreens/TeacherNotifications";
import TeacherStudentsOverview from "./screens/TeacherScreens/TeacherStudentsOverview";
import TeacherCancelClasses from "./screens/TeacherScreens/TeacherCancelClasses";
import TeacherMyStudents from "./screens/TeacherScreens/TeacherMyStudents";
import TeacherStudentProfile from "./screens/TeacherScreens/TeacherStudentProfile";
import TeacherHistory from "./screens/TeacherScreens/TeacherHistory";
import TeacherMarkCourseDone from "./screens/TeacherScreens/TeacherMarkCourseDone";
import TeacherPayment from "./screens/TeacherScreens/TeacherPayment";
import StudentDashboard from "./screens/StudentScreens/StudentDashboard";
import StudentClasses from "./screens/StudentScreens/StudentClasses";
import StudentProfile from "./screens/StudentScreens/StudentProfile";
import StudentAddSubject from "./screens/StudentScreens/StudentAddSubject";
import StudentFindTutor from "./screens/StudentScreens/StudentFindTutor";
import StudentCourses from "./screens/StudentScreens/StudentCourses";
import MyTutor from "./screens/StudentScreens/MyTutor";
import StudentHistory from "./screens/StudentScreens/StudentHistory";
import StudentNotifications from "./screens/StudentScreens/StudentNotifications";
import ParentDashboard from "./screens/ParentScreens/ParentDashboard";
import ParentChildDetail from "./screens/ParentScreens/ParentChildDetail";
import ParentChildCourses from "./screens/ParentScreens/ParentChildCourses";
import ParentChildClasses from "./screens/ParentScreens/ParentChildClasses";
import ParentChildProfile from "./screens/ParentScreens/ParentChildProfile";
import ParentChildSchedule from "./screens/ParentScreens/ParentChildSchedule";
import ParentChildTutors from "./screens/ParentScreens/ParentChildTutors";
import ParentChildFee from "./screens/ParentScreens/ParentChildFee";

function App() {
  const navigate = useNavigate();

  const handleNavigate = (screen) => {
    if (screen === "logout" || screen === "login" || screen === "") {
      localStorage.clear();
      navigate("/");
      return;
    }

    const routesMap = {
      // --- Student Mappings ---
      "studentdashboard": "/student-dashboard",
      "student-addsubject": "/student-addsubject",
      "findtutor": "/student-find-tutor",
      "studentclasses": "/student-classes",
      "studentprofile": "/student-profile",
      "studentcourses": "/student-courses",
      "mytutor": "/student-my-tutor",
      "studenthistory": "/student-history",
      "studentnotifications": "/student-notifications",

      // --- Parent Mappings ---
      "parentdashboard": "/parent-dashboard",
      "parentchildfee": "/parent-child-fee",

      // --- Teacher Mappings ---
      "tutor-dashboard": "/tutor-dashboard",
      "teacher-request": "/teacher-request",
      "teacher-todayclass": "/teacher-todayclass",
      "teacher-addsubject": "/teacher-addsubject",
      "teacher-allclasses": "/teacher-allclasses",
      "teacher-feedback": "/teacher-feedback",
      "teacher-profile": "/teacher-profile",
      "teacher-notifications": "/teacher-notifications",
      "teacherstudentsoverview": "/teacher-students-overview",
      "teachercancelclasses": "/teacher-cancel-classes",
      "teachermystudents": "/teacher-my-students",
      "teacherhistory": "/teacher-history",
      "teachermarkcoursedone": "/teacher-mark-course-done",
      "teacherpayment": "/teacher-payment",

      // --- Admin Mappings ---
      "admin-dashboard": "/admin-dashboard",
      "admin-teacher": "/admin-teacher",
      "admin-student": "/admin-student",
      "admin-subject": "/admin-subject",
      "admin-allclasses": "/admin-allclasses",
      "admin-blocklist": "/admin-blocklist",
      "adminblockedstudents": "/admin-blocked-students",
      "admin-feedback": "/admin-feedback",
      "admintutorcourses": "/admin-tutor-courses",
    };

    if (routesMap[screen]) {
      navigate(routesMap[screen]);
    } else {
      console.warn("Screen path not found for:", screen);
    }
  };

  const [selectedLocation, setSelectedLocation] = useState({ lat: null, lng: null });

  const handleLocationSubmit = (lat, lng) => {
    setSelectedLocation({ lat, lng });
    navigate(-1);
  };

  return (
    <Routes>
      {/* AUTH ROUTES */}
      <Route path="/" element={<AppLayout><Login onNavigate={handleNavigate} /></AppLayout>} />
      <Route path="/roleselect" element={<AppLayout><RoleSelect onStudentSelect={() => navigate("/studentsignup")} onTeacherSelect={() => navigate("/teachersignup")} /></AppLayout>} />
      <Route path="/studentsignup" element={<AppLayout><StudentSignup coords={selectedLocation} onAlreadyHaveAccount={() => navigate("/")} onPinLocation={() => navigate("/pinlocation")} /></AppLayout>} />
      <Route path="/teachersignup" element={<AppLayout><TeacherSignup coords={selectedLocation} onAlreadyHaveAccount={() => navigate("/")} onPinLocation={() => navigate("/pinlocation")} /></AppLayout>} />
      <Route path="/pinlocation" element={<AppLayout><PinLocation onLocationSelect={handleLocationSubmit} /></AppLayout>} />

      {/* ADMIN ROUTES */}
      <Route path="/admin-dashboard" element={<AdminDashboard onNavigate={handleNavigate} />} />
      <Route path="/admin-teacher" element={<AdminTeacher onNavigate={handleNavigate} />} />
      <Route path="/admin-student" element={<AdminStudent onNavigate={handleNavigate} />} />
      <Route path="/admin-subject" element={<AdminSubject onNavigate={handleNavigate} />} />
      <Route path="/admin-allclasses" element={<AdminAllClasses onNavigate={handleNavigate} />} />
      <Route path="/admin-blocklist" element={<AdminBlockList onNavigate={handleNavigate} />} />
      <Route path="/admin-blocked-students" element={<AdminBlockedStudents onNavigate={handleNavigate} />} />
      <Route path="/admin-feedback" element={<AdminFeedback onNavigate={handleNavigate} />} />
      <Route path="/admin-tutor-detail/:tutorId" element={<AdminTutorDetail onNavigate={handleNavigate} />} />
      <Route path="/admin-tutor-courses" element={<AdminTutorCourses onNavigate={handleNavigate} />} />

      {/* TEACHER ROUTES */}
      <Route path="/tutor-dashboard" element={<TeacherDashboard onNavigate={handleNavigate} />} />
      <Route path="/teacher-request" element={<TeacherRequest onNavigate={handleNavigate} />} />
      <Route path="/teacher-todayclass" element={<TeacherTodayClass onNavigate={handleNavigate} />} />
      <Route path="/teacher-addsubject" element={<TeacherAddSubject onNavigate={handleNavigate} />} />
      <Route path="/teacher-allclasses" element={<TeacherAllClasses onNavigate={handleNavigate} />} />
      <Route path="/teacher-feedback" element={<TeacherFeedback onNavigate={handleNavigate} />} />
      <Route path="/teacher-profile" element={<TeacherProfile onNavigate={handleNavigate} />} />
      <Route path="/teacher-notifications" element={<TeacherNotifications onNavigate={handleNavigate} />} />
      <Route path="/teacher-students-overview" element={<TeacherStudentsOverview onNavigate={handleNavigate} />} />
      <Route path="/teacher-cancel-classes" element={<TeacherCancelClasses onNavigate={handleNavigate} />} />
      <Route path="/teacher-my-students" element={<TeacherMyStudents onNavigate={handleNavigate} />} />
      <Route path="/teacher-student-profile/:studentId" element={<TeacherStudentProfile onNavigate={handleNavigate} />} />
      <Route path="/teacher-history" element={<TeacherHistory onNavigate={handleNavigate} />} />
      <Route path="/teacher-mark-course-done" element={<TeacherMarkCourseDone onNavigate={handleNavigate} />} />
      <Route path="/teacher-payment" element={<TeacherPayment onNavigate={handleNavigate} />} />

      {/* STUDENT ROUTES */}
      <Route path="/student-dashboard" element={<StudentDashboard onNavigate={handleNavigate} />} />
      <Route path="/student-classes" element={<StudentClasses onNavigate={handleNavigate} />} />
      <Route path="/student-profile" element={<StudentProfile onNavigate={handleNavigate} />} />
      <Route path="/student-addsubject" element={<StudentAddSubject onNavigate={handleNavigate} />} />
      <Route path="/student-find-tutor" element={<StudentFindTutor onNavigate={handleNavigate} />} />
      <Route path="/student-courses" element={<StudentCourses onNavigate={handleNavigate} />} />
      <Route path="/student-my-tutor" element={<MyTutor onNavigate={handleNavigate} />} />
      <Route path="/student-history" element={<StudentHistory onNavigate={handleNavigate} />} />
      <Route path="/student-notifications" element={<StudentNotifications onNavigate={handleNavigate} />} />

      {/* PARENT ROUTES */}
      <Route path="/parent-dashboard" element={<ParentDashboard onNavigate={handleNavigate} />} />
      <Route path="/parent-child-detail/:studentId" element={<ParentChildDetail onNavigate={handleNavigate} />} />
      <Route path="/parent-child-courses/:studentId" element={<ParentChildCourses onNavigate={handleNavigate} />} />
      <Route path="/parent-child-classes/:studentId/:courseId" element={<ParentChildClasses onNavigate={handleNavigate} />} />
      <Route path="/parent-child-profile/:studentId" element={<ParentChildProfile onNavigate={handleNavigate} />} />
      <Route path="/parent-child-schedule/:studentId" element={<ParentChildSchedule onNavigate={handleNavigate} />} />
      <Route path="/parent-child-tutors/:studentId" element={<ParentChildTutors onNavigate={handleNavigate} />} />
      <Route path="/parent-child-fee" element={<ParentChildFee onNavigate={handleNavigate} />} />

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;