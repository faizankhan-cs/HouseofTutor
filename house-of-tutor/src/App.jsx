import React, { useState } from "react";
import { Routes, Route, Navigate, Outlet, useNavigate } from "react-router-dom";
import "./App.css";

import AppLayout from "./components/AppLayout";
import Login from "./screens/LoginScreens/Login";
import RoleSelect from "./screens/LoginScreens/RoleSelect";
import StudentSignup from "./screens/LoginScreens/StudentSignup";
import TeacherSignup from "./screens/LoginScreens/TeacherSignup";
import PinLocation from "./screens/LoginScreens/PinLocation";
import AdminDashboard from "./screens/AdminScreens/AdminDashboard";
import AdminTeacher from "./screens/AdminScreens/AdminTeacher";
import AdminApprovedTutors from "./screens/AdminScreens/AdminApprovedTutors";
import AdminStudent from "./screens/AdminScreens/AdminStudent";
import AdminSubject from "./screens/AdminScreens/AdminSubject";
import AdminAllClasses from "./screens/AdminScreens/AdminAllClasses";
import AdminBlockList from "./screens/AdminScreens/AdminBlockList";
import AdminBlockedStudents from "./screens/AdminScreens/AdminBlockedStudents";
import AdminFeedback from "./screens/AdminScreens/AdminFeedback";
import AdminTutorDetail from "./screens/AdminScreens/AdminTutorDetail";
import AdminTutorCourses from "./screens/AdminScreens/AdminTutorCourses";
import AdminVenues from "./screens/AdminScreens/AdminVenues";
import TeacherDashboard from "./screens/TeacherScreens/TeacherDashboard";
import TeacherRequest from "./screens/TeacherScreens/TeacherRequest";
import TeacherTodayClass from "./screens/TeacherScreens/TeacherTodayClass";
import TeacherAddSubject from "./screens/TeacherScreens/TeacherAddSubject";
import TeacherAllClasses from "./screens/TeacherScreens/TeacherAllClasses";
import TeacherProfile from "./screens/TeacherScreens/TeacherProfile";
import TeacherNotifications from "./screens/TeacherScreens/TeacherNotifications";
import TeacherStudentsOverview from "./screens/TeacherScreens/TeacherStudentsOverview";
import TeacherCancelClasses from "./screens/TeacherScreens/TeacherCancelClasses";
import TeacherMyStudents from "./screens/TeacherScreens/TeacherMyStudents";
import TeacherStudentProfile from "./screens/TeacherScreens/TeacherStudentProfile";
import TeacherHistory from "./screens/TeacherScreens/TeacherHistory";
import TeacherMarkCourseDone from "./screens/TeacherScreens/TeacherMarkCourseDone";
import TeacherPayment from "./screens/TeacherScreens/TeacherPayment";
import TeacherGroups from "./screens/TeacherScreens/TeacherGroups"; // [TASK-11: Group attendance]
import TeacherMakeUp from "./screens/TeacherScreens/TeacherMakeUp"; // [TASK-13: Make-up class]
import StudentDashboard from "./screens/StudentScreens/StudentDashboard";
import StudentClasses from "./screens/StudentScreens/StudentClasses";
import StudentProfile from "./screens/StudentScreens/StudentProfile";
import StudentAddSubject from "./screens/StudentScreens/StudentAddSubject";
import StudentFindTutor from "./screens/StudentScreens/StudentFindTutor";
import StudentTopTutors from "./screens/StudentScreens/StudentTopTutors"; // [FRIEND-B1]
import AdminTranscripts from "./screens/AdminScreens/AdminTranscripts"; // [FRIEND-B1]
import StudentCourses from "./screens/StudentScreens/StudentCourses";
import MyTutor from "./screens/StudentScreens/MyTutor";
import StudentHistory from "./screens/StudentScreens/StudentHistory";
import StudentToday from "./screens/StudentScreens/StudentToday"; // [MESAM]
import StudentAttendance from "./screens/StudentScreens/StudentAttendance"; // [TASK-12: Attendance view]
import ParentChildAttendance from "./screens/ParentScreens/ParentChildAttendance"; // [TASK-12: Attendance view]
import StudentNotifications from "./screens/StudentScreens/StudentNotifications";
import StudentFee from "./screens/StudentScreens/StudentFee";
import StudentFriends from "./screens/StudentScreens/StudentFriends";
import StudentStudyGroups from "./screens/StudentScreens/StudentStudyGroups";
import ParentDashboard from "./screens/ParentScreens/ParentDashboard";
import ParentChildDetail from "./screens/ParentScreens/ParentChildDetail";
import ParentChildCourses from "./screens/ParentScreens/ParentChildCourses";
import ParentChildClasses from "./screens/ParentScreens/ParentChildClasses";
import ParentChildProfile from "./screens/ParentScreens/ParentChildProfile";
import ParentChildSchedule from "./screens/ParentScreens/ParentChildSchedule";
import ParentChildTutors from "./screens/ParentScreens/ParentChildTutors";
import ParentChildFee from "./screens/ParentScreens/ParentChildFee";
import AdminAnnouncements from "./screens/AdminScreens/AdminAnnouncements"; // [TASK-20]
import AdminComplaints from "./screens/AdminScreens/AdminComplaints"; // [TASK-21]
import StudentComplaints from "./screens/StudentScreens/StudentComplaints"; // [TASK-21]
import ParentComplaints from "./screens/ParentScreens/ParentComplaints"; // [TASK-21]
import TeacherComplaints from "./screens/TeacherScreens/TeacherComplaints";
import StudentReplacement from "./screens/StudentScreens/StudentReplacement"; // [MARYAM-M7]
import TeacherReplacement from "./screens/TeacherScreens/TeacherReplacement";
import AdminReplacement from "./screens/AdminScreens/AdminReplacement";
import AdminPayments from "./screens/AdminScreens/AdminPayments"; // [FRIEND-B3]
import TeacherEarnings from "./screens/TeacherScreens/TeacherEarnings"; // [FRIEND-B3]
import AdminRestoreRequests from "./screens/AdminScreens/AdminRestoreRequests"; // [FRIEND-B5]
// [FRIEND-B7]
import StudentAssessments from "./screens/StudentScreens/StudentAssessments";
import StudentProgress from "./screens/StudentScreens/StudentProgress";
import ParentChildProgress from "./screens/ParentScreens/ParentChildProgress";
import TeacherAssessments from "./screens/TeacherScreens/TeacherAssessments";
import AdminAcademics from "./screens/AdminScreens/AdminAcademics";
import StudentChat from "./screens/StudentScreens/StudentChat"; // [FRIEND-B8]
import TeacherChat from "./screens/TeacherScreens/TeacherChat";

// Sends logged-out visitors back to the login screen.
function RequireAuth() {
  return localStorage.getItem("token") ? <Outlet /> : <Navigate to="/" replace />;
}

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
      "studenttoptutors": "/student-top-tutors", // [FRIEND-B1]
      "admintranscripts": "/admin-transcripts", // [FRIEND-B1]
      "adminpayments": "/admin-payments", // [FRIEND-B3]
      "adminrestore": "/admin-restore-requests", // [FRIEND-B5]
      "studentassessments": "/student-assessments", // [FRIEND-B7]
      "studentprogress": "/student-progress-report",
      "teacherassessments": "/teacher-assessments",
      "adminacademics": "/admin-academics",
      "studentchat": "/student-chat", // [FRIEND-B8]
      "teacherchat": "/teacher-chat",
      "teacherearnings": "/teacher-earnings",
      "studentclasses": "/student-classes",
      "studentprofile": "/student-profile",
      "studentcourses": "/student-courses",
      "mytutor": "/student-my-tutor",
      "studenthistory": "/student-history",
      "studenttoday": "/student-today", // [MESAM]
      "studentattendance": "/student-attendance", // [TASK-12: Attendance view]
      "studentnotifications": "/student-notifications",
      "studentfee": "/student-fee",
      "studentfriends": "/student-friends",
      "studentstudygroups": "/student-study-groups",

      // --- Parent Mappings ---
      "parentdashboard": "/parent-dashboard",
      "parentchildfee": "/parent-child-fee",

      // --- Teacher Mappings ---
      "tutor-dashboard": "/tutor-dashboard",
      "teacher-request": "/teacher-request",
      "teacher-todayclass": "/teacher-todayclass",
      "teacher-addsubject": "/teacher-addsubject",
      "teacher-allclasses": "/teacher-allclasses",
      "teacher-profile": "/teacher-profile",
      "teacher-notifications": "/teacher-notifications",
      "teacherstudentsoverview": "/teacher-students-overview",
      "teachercancelclasses": "/teacher-cancel-classes",
      "teachermystudents": "/teacher-my-students",
      "teacherhistory": "/teacher-history",
      "teachermarkcoursedone": "/teacher-mark-course-done",
      "teacherpayment": "/teacher-payment",
      "teachergroups": "/teacher-groups", // [TASK-11: Group attendance]
      "teachermakeup": "/teacher-makeup", // [TASK-13: Make-up class]

      // --- Admin Mappings ---
      "admindashboard": "/admin-dashboard",
      "adminteacher": "/admin-teacher",
      "adminstudent": "/admin-student",
      "adminsubject": "/admin-subject",
      "adminallclasses": "/admin-allclasses",
      "adminblocklist": "/admin-blocklist",
      "adminblockedstudents": "/admin-blocked-students",
      "adminfeedback": "/admin-feedback",
      "admintutorcourses": "/admin-tutor-courses",
      "adminapprovedtutors": "/admin-approved-tutors",
      "adminvenues": "/admin-venues",
      "adminannouncements": "/admin-announcements", // [TASK-20]
      "admincomplaints": "/admin-complaints", // [TASK-21]
      "studentcomplaints": "/student-complaints", // [TASK-21]
      "parentcomplaints": "/parent-complaints", // [TASK-21]
      "teachercomplaints": "/teacher-complaints",
      "studentreplacement": "/student-replacement", // [MARYAM-M7]
      "teacherreplacement": "/teacher-replacement",
      "adminreplacement": "/admin-replacement",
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

      <Route element={<RequireAuth />}>
      {/* ADMIN ROUTES */}
      <Route path="/admin-dashboard" element={<AdminDashboard onNavigate={handleNavigate} />} />
      <Route path="/admin-teacher" element={<AdminTeacher onNavigate={handleNavigate} />} />
      <Route path="/admin-approved-tutors" element={<AdminApprovedTutors onNavigate={handleNavigate} />} />
      <Route path="/admin-student" element={<AdminStudent onNavigate={handleNavigate} />} />
      <Route path="/admin-subject" element={<AdminSubject onNavigate={handleNavigate} />} />
      <Route path="/admin-allclasses" element={<AdminAllClasses onNavigate={handleNavigate} />} />
      <Route path="/admin-blocklist" element={<AdminBlockList onNavigate={handleNavigate} />} />
      <Route path="/admin-blocked-students" element={<AdminBlockedStudents onNavigate={handleNavigate} />} />
      <Route path="/admin-feedback" element={<AdminFeedback onNavigate={handleNavigate} />} />
      <Route path="/admin-tutor-detail/:tutorId" element={<AdminTutorDetail onNavigate={handleNavigate} />} />
      <Route path="/admin-tutor-courses" element={<AdminTutorCourses onNavigate={handleNavigate} />} />
      <Route path="/admin-venues" element={<AdminVenues onNavigate={handleNavigate} />} />
      <Route path="/admin-transcripts" element={<AdminTranscripts onNavigate={handleNavigate} />} /> {/* [FRIEND-B1] */}
      <Route path="/student-top-tutors" element={<StudentTopTutors onNavigate={handleNavigate} />} /> {/* [FRIEND-B1] */}

      <Route path="/admin-announcements" element={<AdminAnnouncements onNavigate={handleNavigate} />} /> {/* [TASK-20] */}
      <Route path="/admin-complaints" element={<AdminComplaints onNavigate={handleNavigate} />} /> {/* [TASK-21] */}
      <Route path="/student-complaints" element={<StudentComplaints onNavigate={handleNavigate} />} /> {/* [TASK-21] */}
      <Route path="/parent-complaints" element={<ParentComplaints onNavigate={handleNavigate} />} /> {/* [TASK-21] */}
      <Route path="/teacher-complaints" element={<TeacherComplaints onNavigate={handleNavigate} />} />
      <Route path="/student-replacement" element={<StudentReplacement onNavigate={handleNavigate} />} /> {/* [MARYAM-M7] */}
      <Route path="/teacher-replacement" element={<TeacherReplacement onNavigate={handleNavigate} />} />
      <Route path="/admin-replacement" element={<AdminReplacement onNavigate={handleNavigate} />} />

      {/* TEACHER ROUTES */}
      <Route path="/tutor-dashboard" element={<TeacherDashboard onNavigate={handleNavigate} />} />
      <Route path="/teacher-request" element={<TeacherRequest onNavigate={handleNavigate} />} />
      <Route path="/teacher-todayclass" element={<TeacherTodayClass onNavigate={handleNavigate} />} />
      <Route path="/teacher-addsubject" element={<TeacherAddSubject onNavigate={handleNavigate} />} />
      <Route path="/teacher-allclasses" element={<TeacherAllClasses onNavigate={handleNavigate} />} />
      <Route path="/teacher-profile" element={<TeacherProfile onNavigate={handleNavigate} />} />
      <Route path="/teacher-notifications" element={<TeacherNotifications onNavigate={handleNavigate} />} />
      <Route path="/teacher-students-overview" element={<TeacherStudentsOverview onNavigate={handleNavigate} />} />
      <Route path="/teacher-cancel-classes" element={<TeacherCancelClasses onNavigate={handleNavigate} />} />
      <Route path="/teacher-my-students" element={<TeacherMyStudents onNavigate={handleNavigate} />} />
      <Route path="/teacher-student-profile/:studentId" element={<TeacherStudentProfile onNavigate={handleNavigate} />} />
      <Route path="/teacher-history" element={<TeacherHistory onNavigate={handleNavigate} />} />
      <Route path="/teacher-mark-course-done" element={<TeacherMarkCourseDone onNavigate={handleNavigate} />} />
      <Route path="/teacher-payment" element={<TeacherPayment onNavigate={handleNavigate} />} />
      <Route path="/teacher-earnings" element={<TeacherEarnings onNavigate={handleNavigate} />} /> {/* [FRIEND-B3] */}
      <Route path="/admin-payments" element={<AdminPayments onNavigate={handleNavigate} />} />
      {/* [FRIEND-B7] */}
      <Route path="/student-assessments" element={<StudentAssessments onNavigate={handleNavigate} />} />
      <Route path="/student-progress-report" element={<StudentProgress onNavigate={handleNavigate} />} />
      <Route path="/parent-child-progress/:studentId" element={<ParentChildProgress onNavigate={handleNavigate} />} />
      <Route path="/teacher-assessments" element={<TeacherAssessments onNavigate={handleNavigate} />} />
      <Route path="/admin-academics" element={<AdminAcademics onNavigate={handleNavigate} />} />
      <Route path="/student-chat" element={<StudentChat onNavigate={handleNavigate} />} /> {/* [FRIEND-B8] */}
      <Route path="/teacher-chat" element={<TeacherChat onNavigate={handleNavigate} />} />
      <Route path="/admin-restore-requests" element={<AdminRestoreRequests onNavigate={handleNavigate} />} /> {/* [FRIEND-B5] */}
      <Route path="/teacher-groups" element={<TeacherGroups onNavigate={handleNavigate} />} /> {/* [TASK-11: Group attendance] */}
      <Route path="/teacher-makeup" element={<TeacherMakeUp onNavigate={handleNavigate} />} /> {/* [TASK-13: Make-up class] */}

      {/* STUDENT ROUTES */}
      <Route path="/student-dashboard" element={<StudentDashboard onNavigate={handleNavigate} />} />
      <Route path="/student-classes" element={<StudentClasses onNavigate={handleNavigate} />} />
      <Route path="/student-profile" element={<StudentProfile onNavigate={handleNavigate} />} />
      <Route path="/student-addsubject" element={<StudentAddSubject onNavigate={handleNavigate} />} />
      <Route path="/student-find-tutor" element={<StudentFindTutor onNavigate={handleNavigate} />} />
      <Route path="/student-courses" element={<StudentCourses onNavigate={handleNavigate} />} />
      <Route path="/student-my-tutor" element={<MyTutor onNavigate={handleNavigate} />} />
      <Route path="/student-history" element={<StudentHistory onNavigate={handleNavigate} />} />
      <Route path="/student-today" element={<StudentToday onNavigate={handleNavigate} />} /> {/* [MESAM] */}
      <Route path="/student-attendance" element={<StudentAttendance onNavigate={handleNavigate} />} /> {/* [TASK-12: Attendance view] */}
      <Route path="/parent-child-attendance/:studentId" element={<ParentChildAttendance onNavigate={handleNavigate} />} /> {/* [TASK-12: Attendance view] */}
      <Route path="/student-notifications" element={<StudentNotifications onNavigate={handleNavigate} />} />
      <Route path="/student-fee" element={<StudentFee onNavigate={handleNavigate} />} />
      <Route path="/student-friends" element={<StudentFriends onNavigate={handleNavigate} />} />
      <Route path="/student-study-groups" element={<StudentStudyGroups onNavigate={handleNavigate} />} />

      {/* PARENT ROUTES */}
      <Route path="/parent-dashboard" element={<ParentDashboard onNavigate={handleNavigate} />} />
      <Route path="/parent-child-detail/:studentId" element={<ParentChildDetail onNavigate={handleNavigate} />} />
      <Route path="/parent-child-courses/:studentId" element={<ParentChildCourses onNavigate={handleNavigate} />} />
      <Route path="/parent-child-classes/:studentId/:courseId" element={<ParentChildClasses onNavigate={handleNavigate} />} />
      <Route path="/parent-child-profile/:studentId" element={<ParentChildProfile onNavigate={handleNavigate} />} />
      <Route path="/parent-child-schedule/:studentId" element={<ParentChildSchedule onNavigate={handleNavigate} />} />
      <Route path="/parent-child-tutors/:studentId" element={<ParentChildTutors onNavigate={handleNavigate} />} />
      <Route path="/parent-child-fee" element={<ParentChildFee onNavigate={handleNavigate} />} />
      <Route path="/parent-child-fee/:studentId" element={<ParentChildFee onNavigate={handleNavigate} />} />
      </Route>

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;