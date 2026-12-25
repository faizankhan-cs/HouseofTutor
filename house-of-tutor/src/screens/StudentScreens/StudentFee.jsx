import React, { useEffect, useState } from "react";
import axios from "axios";
import PaymentHistory from "../../components/PaymentHistory"; // [FRIEND-B1]
import {
  IoWalletOutline, IoPeopleOutline, IoReceiptOutline, IoCheckmarkDoneCircleOutline,
  IoHourglassOutline, IoCashOutline, IoCheckmarkCircle,
} from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";
import PayProofFields from "../../components/PayProofFields";
import GroupFees from "../../components/GroupFees"; // [GROUPFEE]
import { submitPayment } from "../../components/friendApi"; // [FRIEND-B3]

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 });
}

function StudentFee({ onNavigate }) {
  const [fee, setFee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notEligible, setNotEligible] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [selectedFeeId, setSelectedFeeId] = useState(null);
  const [remainingAmount, setRemainingAmount] = useState(0);
  const [paymentType, setPaymentType] = useState("");
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState(""); // [FRIEND-B3]
  const [proof, setProof] = useState(null);

  useEffect(() => {
    loadFee();
  }, []);

  const loadFee = async () => {
    try {
      setLoading(true);
      setNotEligible(false);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_STUDENT}/student-fee`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFee(response.data || null);
    } catch (error) {
      if (error.response?.status === 401) {
        setNotEligible(true);
      } else {
        console.error("Load fee error:", error);
        alert("Failed to load fee information.");
      }
    } finally {
      setLoading(false);
    }
  };

  const openPaymentDialog = (course, type) => {
    const courseRemaining = Number(course.remaining || 0);
    if (courseRemaining <= 0) {
      alert("This course's fee has already been fully paid.");
      return;
    }
    setSelectedFeeId(course.feeId);
    setRemainingAmount(courseRemaining);
    setPaymentType(type);
    setAmount(type === "Full" ? courseRemaining.toString() : "");
    setReference("");
    setProof(null);
    setShowModal(true);
  };

  const sendPayment = async () => {
    if (!selectedFeeId) return alert("Payment fee record not found.");
    if (!amount || amount.toString().trim() === "") return alert("Please enter amount.");

    const enteredAmount = parseFloat(amount);
    if (isNaN(enteredAmount) || enteredAmount <= 0) return alert("Please enter a valid amount.");
    if (enteredAmount > remainingAmount) return alert("Amount cannot be greater than the remaining fee.");

    if (!proof) return alert("Please attach the payment screenshot.");

    try {
      setSending(true);
      const response = await submitPayment(selectedFeeId, enteredAmount, reference, proof); // [FRIEND-B3]
      alert(response.data?.message || response.data || "Payment sent successfully.");
      setShowModal(false);
      setAmount("");
      setSelectedFeeId(null);
      setRemainingAmount(0);
      setPaymentType("");
      await loadFee();
    } catch (error) {
      console.error("Send payment error:", error);
      alert(error.response?.data?.message || error.response?.data || "Payment failed.");
    } finally {
      setSending(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  return (
    <StudentLayout currentScreen="studentfee" onNavigate={onNavigate}>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">Fee &amp; Payments</h2>
          <p className="tdc-subtitle">Your course fees, what you have paid and what is left</p>
        </div>
        {!loading && fee && (
          <div className="tas2-header-right tas2-header-right-abs">
            <span className="tdc-count">
              {(fee.courses || []).length} {(fee.courses || []).length === 1 ? "course" : "courses"}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoWalletOutline />
          <p>Loading fee information...</p>
        </div>
      ) : notEligible ? (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>This section is only available for students who pay their own course fee.</p>
        </div>
      ) : fee ? (
        <>
          <div className="tso-stats pay-stats">
            <div className="tso-stat tso-stat-primary">
              <span className="tso-stat-icon"><IoReceiptOutline /></span>
              <div>
                <p className="tso-stat-label">Total Fee</p>
                <p className="tso-stat-value">Rs. {formatMoney(fee.totalFee)}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoCheckmarkDoneCircleOutline /></span>
              <div>
                <p className="tso-stat-label">Paid</p>
                <p className="tso-stat-value">Rs. {formatMoney(fee.totalPaid)}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoHourglassOutline /></span>
              <div>
                <p className="tso-stat-label">Remaining</p>
                <p className="tso-stat-value">Rs. {formatMoney(fee.totalRemaining)}</p>
              </div>
            </div>
          </div>

          {(fee.courses || []).length > 0 ? (
            <div className="tdc-table-wrap">
              <table className="tdc-table tsf-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th className="tdc-col-left">Tutor</th>
                    <th>Total Fee</th>
                    <th>Paid</th>
                    <th>Remaining</th>
                    <th>Progress</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(fee.courses || []).map((course) => {
                    const total = Number(course.totalFee || 0);
                    const paid = Number(course.paid || 0);
                    const remaining = Number(course.remaining || 0);
                    const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
                    return (
                      <tr key={course.feeId}>
                        <td className="tdc-strong">{course.course}</td>
                        <td className="tdc-col-left">
                          <div className="tdc-student">
                            <div className="tdc-avatar">{getInitials(course.tutor)}</div>
                            <span className="tdc-name">{course.tutor}</span>
                          </div>
                        </td>
                        <td className="tdc-nowrap tdc-strong">Rs. {formatMoney(total)}</td>
                        <td className="tdc-nowrap">
                          <span className="tsfee-paid">Rs. {formatMoney(paid)}</span>
                        </td>
                        <td className="tdc-nowrap">
                          <span className={remaining > 0 ? "tsfee-due" : "tas2-muted"}>Rs. {formatMoney(remaining)}</span>
                        </td>
                        <td>
                          <div className="tsfee-progress">
                            <div className="tsfee-bar">
                              <div className="tsfee-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="tsfee-pct">{pct}%</span>
                          </div>
                        </td>
                        <td className="tdc-nowrap">
                          {remaining > 0 ? (
                            <div className="tdc-actions">
                              <button className="tdc-btn tdc-btn-primary" onClick={() => openPaymentDialog(course, "Full")}>
                                <IoCashOutline /> Pay Full
                              </button>
                              <button className="tdc-btn tdc-btn-outline" onClick={() => openPaymentDialog(course, "Partial")}>
                                <IoWalletOutline /> Pay Partial
                              </button>
                            </div>
                          ) : (
                            <span className="tso-done-text"><IoCheckmarkCircle /> Fully Paid</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="tdc-empty">
              <IoReceiptOutline />
              <p>No course fees found.</p>
            </div>
          )}
        </>
      ) : (
        <div className="tdc-empty">
          <IoReceiptOutline />
          <p>No fee information available.</p>
        </div>
      )}

      <GroupFees /> {/* [GROUPFEE] */}
      <PaymentHistory /> {/* [FRIEND-B1] */}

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

            <PayProofFields feeId={selectedFeeId} reference={reference} onReference={setReference} onFile={setProof} />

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
    </StudentLayout>
  );
}

export default StudentFee;
