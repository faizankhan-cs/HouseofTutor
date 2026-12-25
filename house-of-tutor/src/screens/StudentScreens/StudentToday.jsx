// [MESAM] student: the classes of today
import React, { useEffect, useState } from "react";
import StudentLayout from "../../components/StudentLayout";
import DataTable from "../../components/DataTable";
import api from "../../components/friendApi";

function StudentToday({ onNavigate }) {
  const [classes, setClasses] = useState(null);

  useEffect(() => {
    api.get("/Student/today-classes")
      .then((res) => setClasses(res.data.data || []))
      .catch((error) => { console.error("Today classes error:", error); setClasses([]); });
  }, []);

  return (
    <StudentLayout currentScreen="studenttoday" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Today's Classes</h2>
          <p className="tdc-subtitle">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "short", year: "numeric" })}</p>
        </div>
      </div>
      {!classes ? (
        <p className="loader">Loading classes...</p>
      ) : (
        <DataTable
          headers={["Time", "Course", "Tutor", "Type"]}
          rows={classes.map((c) => [c.time, c.course_name, c.tutor_name, c.request_type])}
          empty="No classes today."
        />
      )}
    </StudentLayout>
  );
}

export default StudentToday;
