import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";

function TeacherPayment({ onNavigate }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/payment-list`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPayments(response.data || []);
    } catch (error) {
      console.error("Load payments error:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (paymentId, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_TUTOR}/payment-status`, { paymentId, status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Payment status updated.");
      loadPayments();
    } catch (error) {
      console.error("Update payment status error:", error);
      alert("Unable to update payment.");
    }
  };

  const totalReceived = payments
    .filter((p) => p.tutorStatus === "Received")
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalPending = payments
    .filter((p) => p.tutorStatus !== "Received")
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return (
    <TeacherLayout currentScreen="teacherpayment" onNavigate={onNavigate}>
      <h2 className="scl-title">Payments</h2>

      {loading ? (
        <p className="loader">Loading payments...</p>
      ) : (
        <>
          <div className="ttc-card" style={{ backgroundColor: "#00897b", color: "#fff" }}>
            <p className="ttc-time" style={{ color: "#fff" }}>Received: Rs. {totalReceived.toLocaleString()}</p>
            <p className="ttc-time" style={{ color: "#fff" }}>Pending: Rs. {totalPending.toLocaleString()}</p>
          </div>

          {payments.length > 0 ? (
            payments.map((item) => (
              <div className="ttc-card" key={item.paymentId}>
                <p className="ttc-time">Rs. {Number(item.amount).toLocaleString()}</p>
                <p className="ttc-detail">Student: {item.student}</p>
                <p className="ttc-detail">Course: {item.course}</p>
                <p className="ttc-detail">Type: {item.paymentType}</p>
                <p className="ttc-detail">Date: {item.paymentDate ? new Date(item.paymentDate).toLocaleDateString() : "N/A"}</p>
                <p className="ttc-detail">Status: {item.tutorStatus}</p>

                {item.tutorStatus !== "Received" && (
                  <div className="ttc-actions">
                    <button className="ttc-btn" onClick={() => updateStatus(item.paymentId, "Received")}>
                      Mark Received
                    </button>
                    <button className="ttc-btn" style={{ backgroundColor: "#e74c3c" }} onClick={() => updateStatus(item.paymentId, "NotReceived")}>
                      Not Received
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="no-data">No payments found.</p>
          )}
        </>
      )}
    </TeacherLayout>
  );
}

export default TeacherPayment;
