import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../App.css";
import ParentLayout from "../../components/ParentLayout";
import { API_PARENT } from "../../assets/config";

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 });
}

function ParentChildFee({ onNavigate }) {
  const [children, setChildren] = useState([]);
  const [totalFee, setTotalFee] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalRemaining, setTotalRemaining] = useState(0);
  const [selectedChild, setSelectedChild] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedFeeId, setSelectedFeeId] = useState(null);
  const [remainingAmount, setRemainingAmount] = useState(0);
  const [paymentType, setPaymentType] = useState("");
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadFees();
  }, []);

  const loadFees = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_PARENT}/children-fee`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data || {};
      setTotalFee(Number(data.totalFee || 0));
      setTotalPaid(Number(data.totalPaid || 0));
      setTotalRemaining(Number(data.totalRemaining || 0));

      const childrenData = Array.isArray(data.children) ? data.children : [];
      setChildren(childrenData);

      if (childrenData.length > 0) {
        setSelectedChild((prev) => {
          if (!prev) return childrenData[0];
          return childrenData.find((c) => c.studentId === prev.studentId) || childrenData[0];
        });
      } else {
        setSelectedChild(null);
      }
    } catch (error) {
      console.error("Load fees error:", error);
    } finally {
      setLoading(false);
    }
  };

  const openPaymentDialog = (type) => {
    if (!selectedChild) {
      alert("Please select a child first.");
      return;
    }
    const courses = selectedChild.courses || [];
    const outstandingCourse = courses.find((course) => Number(course.remaining || 0) > 0);

    if (!outstandingCourse || Number(selectedChild.totalRemaining || 0) <= 0) {
      alert("This child's fee has already been completely paid.");
      return;
    }

    const childRemaining = Number(selectedChild.totalRemaining || 0);
    setSelectedFeeId(outstandingCourse.feeId);
    setRemainingAmount(childRemaining);
    setPaymentType(type);
    setAmount(type === "Full" ? childRemaining.toString() : "");
    setShowModal(true);
  };

  const sendPayment = async () => {
    if (!selectedFeeId) return alert("Payment fee record not found.");
    if (!amount || amount.trim() === "") return alert("Please enter amount.");

    const enteredAmount = parseFloat(amount);
    if (isNaN(enteredAmount) || enteredAmount <= 0) return alert("Please enter a valid amount.");
    if (enteredAmount > remainingAmount) return alert("Amount cannot be greater than the remaining fee.");

    try {
      setSending(true);
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_PARENT}/send-payment`, {
        feeId: selectedFeeId,
        amount: enteredAmount,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(response.data?.message || "Payment sent successfully.");
      setShowModal(false);
      setAmount("");
      setSelectedFeeId(null);
      setRemainingAmount(0);
      setPaymentType("");
      await loadFees();
    } catch (error) {
      console.error("Send payment error:", error);
      alert(error.response?.data?.message || "Payment failed.");
    } finally {
      setSending(false);
    }
  };

  return (
    <ParentLayout currentScreen="parentchildfee" onNavigate={onNavigate}>
      <h2 className="scl-title">Fee Overview</h2>

      {loading ? (
        <p className="loader">Loading fee information...</p>
      ) : (
        <>
          <div className="ttc-card" style={{ backgroundColor: "#00897b", color: "#fff" }}>
            <p className="ttc-time" style={{ color: "#fff" }}>Total Fee: Rs. {formatMoney(totalFee)}</p>
            <p className="ttc-time" style={{ color: "#fff" }}>Paid: Rs. {formatMoney(totalPaid)}</p>
            <p className="ttc-time" style={{ color: "#fff" }}>Remaining: Rs. {formatMoney(totalRemaining)}</p>
          </div>

          {children.length > 0 ? (
            <>
              <div className="admin-subject-header">
                <select
                  className="td-modal-input"
                  value={selectedChild?.studentId || ""}
                  onChange={(e) => setSelectedChild(children.find((c) => c.studentId === Number(e.target.value)))}
                >
                  {children.map((child) => (
                    <option key={child.studentId} value={child.studentId}>{child.studentName}</option>
                  ))}
                </select>
              </div>

              {selectedChild && (
                <div className="scl-card">
                  <div className="scl-card-accent"></div>
                  <div className="scl-card-content">
                    <h3 className="scl-course-title">{selectedChild.studentName}</h3>
                    <p className="scl-tutor-name">
                      Fee: Rs. {formatMoney(selectedChild.totalFee)} — Paid: Rs. {formatMoney(selectedChild.totalPaid)} — Remaining: Rs. {formatMoney(selectedChild.totalRemaining)}
                    </p>

                    {(selectedChild.courses || []).map((course) => (
                      <div className="ttc-card" key={course.feeId}>
                        <p className="ttc-time">{course.course} — Tutor: {course.tutor}</p>
                        <p className="ttc-detail">
                          Fee: Rs. {formatMoney(course.totalFee)} — Paid: Rs. {formatMoney(course.paid)} — Remaining: Rs. {formatMoney(course.remaining)}
                        </p>
                      </div>
                    ))}

                    {Number(selectedChild.totalRemaining || 0) > 0 && (
                      <div className="scl-actions">
                        <button className="scl-action-btn" onClick={() => openPaymentDialog("Full")}>Pay Full</button>
                        <button className="scl-action-btn" onClick={() => openPaymentDialog("Partial")}>Pay Partial</button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="no-data">No children linked to your account.</p>
          )}
        </>
      )}

      {showModal && (
        <div className="custom-modal-overlay" onClick={() => !sending && setShowModal(false)}>
          <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">{paymentType} Payment</h3>
            <p className="scl-modal-subtitle">Remaining: Rs. {formatMoney(remainingAmount)}</p>

            <label className="td-modal-label">Amount</label>
            <input
              type="number"
              className="td-modal-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={paymentType === "Full"}
            />

            <div className="td-modal-actions">
              <button className="td-save-btn" onClick={sendPayment} disabled={sending}>
                {sending ? "Sending..." : "Send Payment"}
              </button>
              <button className="td-cancel-btn" onClick={() => setShowModal(false)} disabled={sending}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </ParentLayout>
  );
}

export default ParentChildFee;
