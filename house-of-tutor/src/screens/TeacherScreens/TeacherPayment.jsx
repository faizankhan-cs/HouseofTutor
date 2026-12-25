import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  IoWalletOutline, IoCheckmarkDoneCircleOutline, IoHourglassOutline, IoReceiptOutline,
  IoCashOutline, IoCheckmarkCircle, IoCloseCircle,
} from "react-icons/io5";
import TeacherLayout from "../../components/TeacherLayout";
import { API_TUTOR } from "../../assets/config";
import PaymentAccountCard from "../../components/PaymentAccountCard"; // [FRIEND-B3]
import api, { errorText } from "../../components/friendApi";
import { SERVER_BASE } from "../../assets/config";

function TeacherPayment({ onNavigate }) {
  const [payments, setPayments] = useState([]);
  const [totalReceived, setTotalReceived] = useState(0);
  const [loading, setLoading] = useState(true);

  const [proofs, setProofs] = useState({}); // [FRIEND-B3] screenshot and reference by payment

  useEffect(() => {
    loadPayments();
  }, []);

  const loadProofs = () =>
    api.get("/Payments/tutor-list")
      .then((res) => setProofs(Object.fromEntries(res.data.payments.map((p) => [p.paymentId, p]))))
      .catch((error) => console.error("Proof error:", error));

  const loadPayments = async () => {
    try {
      setLoading(true);
      loadProofs();
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_TUTOR}/payment-list`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPayments(response.data?.payments || []);
      setTotalReceived(response.data?.totalCollected || 0);
    } catch (error) {
      console.error("Load payments error:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (paymentId, status) => {
    // [FRIEND-B3] a rejection needs a reason
    let reason = "";
    if (status === "NotReceived") {
      reason = window.prompt("Why was this payment not received?") || "";
      if (!reason.trim()) return;
    }
    try {
      const res = status === "Received"
        ? await api.put(`/Payments/${paymentId}/verify`)
        : await api.put(`/Payments/${paymentId}/reject`, { reason });
      alert(res.data.message);
      loadPayments();
    } catch (error) {
      alert(errorText(error, "Unable to update payment."));
    }
  };

  const totalPending = payments
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const getStatusClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "received") return "tas2-grade tas2-grade-a";
    if (s.includes("not")) return "tas2-grade tas2-grade-d";
    return "tas2-grade tas2-grade-c";
  };

  return (
    <TeacherLayout currentScreen="teacherpayment" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Payments</h2>
          <p className="tdc-subtitle">Fee payments sent to you and their confirmation status</p>
        </div>
      </div>

      <PaymentAccountCard />

      {loading ? (
        <div className="tdc-empty">
          <IoWalletOutline />
          <p>Loading payments...</p>
        </div>
      ) : (
        <>
          <div className="tso-stats pay-stats">
            <div className="tso-stat tso-stat-primary">
              <span className="tso-stat-icon"><IoCheckmarkDoneCircleOutline /></span>
              <div>
                <p className="tso-stat-label">Received</p>
                <p className="tso-stat-value">Rs. {totalReceived.toLocaleString()}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoHourglassOutline /></span>
              <div>
                <p className="tso-stat-label">Pending</p>
                <p className="tso-stat-value">Rs. {totalPending.toLocaleString()}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoReceiptOutline /></span>
              <div>
                <p className="tso-stat-label">Payments</p>
                <p className="tso-stat-value">{payments.length}</p>
              </div>
            </div>
          </div>

          {payments.length > 0 ? (
            <div className="tdc-table-wrap">
              <table className="tdc-table">
                <thead>
                  <tr>
                    <th className="tdc-col-left">Student</th>
                    <th>Course</th>
                    <th>Amount</th>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((item) => (
                    <tr key={item.paymentId}>
                      <td className="tdc-col-left">
                        <div className="tdc-student">
                          <div className="tdc-avatar">{getInitials(item.student)}</div>
                          <span className="tdc-name">{item.student}</span>
                        </div>
                      </td>
                      <td className="tdc-strong">{item.course}</td>
                      <td className="tdc-nowrap">
                        <span className="tas2-rate">
                          <IoCashOutline className="tas2-rate-icon" />
                          <strong>Rs. {Number(item.amount).toLocaleString()}</strong>
                        </span>
                      </td>
                      <td><span className="tdc-type">{item.paymentType || "N/A"}</span></td>
                      <td className="tdc-nowrap">{formatDate(item.paymentDate)}</td>
                      <td>
                        <span className={getStatusClass(item.tutorStatus)}>{item.tutorStatus || "Pending"}</span>
                      </td>
                      <td className="tdc-nowrap">
                        {proofs[item.paymentId]?.paymentProofPath && (
                          <a className="tdc-btn tdc-btn-outline" href={SERVER_BASE + proofs[item.paymentId].paymentProofPath} target="_blank" rel="noreferrer">
                            Proof{proofs[item.paymentId].transactionReference ? ` · ${proofs[item.paymentId].transactionReference}` : ""}
                          </a>
                        )}
                        {proofs[item.paymentId]?.status === "Rejected" ? (
                          <span className="tas2-muted">Rejected: {proofs[item.paymentId].rejectionReason || "not received"}</span>
                        ) : item.tutorStatus !== "Received" ? (
                          <div className="tdc-actions">
                            <button className="tdc-btn tdc-btn-primary" onClick={() => updateStatus(item.paymentId, "Received")}>
                              <IoCheckmarkCircle /> Mark Received
                            </button>
                            <button className="tdc-btn tdc-btn-danger" onClick={() => updateStatus(item.paymentId, "NotReceived")}>
                              <IoCloseCircle /> Not Received
                            </button>
                          </div>
                        ) : (
                          <span className="tso-done-text"><IoCheckmarkCircle /> Confirmed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="tdc-empty">
              <IoWalletOutline />
              <p>No payments found.</p>
            </div>
          )}
        </>
      )}
    </TeacherLayout>
  );
}

export default TeacherPayment;
