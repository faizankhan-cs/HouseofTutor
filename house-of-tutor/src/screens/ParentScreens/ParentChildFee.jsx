import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  IoWalletOutline, IoReceiptOutline, IoCheckmarkDoneCircleOutline, IoHourglassOutline,
  IoCashOutline, IoCheckmarkCircle, IoPeopleOutline,
} from "react-icons/io5";
import ParentLayout from "../../components/ParentLayout";
import ChildLayout from "../../components/ChildLayout";
import { API_PARENT } from "../../assets/config";
import PaymentHistory from "../../components/PaymentHistory"; // [MARYAM-M1]
import GroupFees from "../../components/GroupFees"; // [GROUPFEE]
import PayProofFields from "../../components/PayProofFields";
import { submitPayment } from "../../components/friendApi"; // [FRIEND-B3]

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 });
}

function ParentChildFee({ onNavigate }) {
  const { studentId: routeStudentId } = useParams();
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
  const [reference, setReference] = useState(""); // [FRIEND-B3]
  const [proof, setProof] = useState(null);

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
          // Opened from a child's sidebar: always show that child.
          if (routeStudentId) {
            return childrenData.find((c) => String(c.studentId) === String(routeStudentId)) || null;
          }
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

  // Amount not yet covered by any payment: remaining (unpaid after Received)
  // minus payments still waiting for the tutor's confirmation.
  const getPayable = (course) =>
    Math.max(0, Number(course.remaining || 0) - Number(course.pending || 0));

  // The backend's send-payment works per course fee (feeId), so payments are
  // made course by course, capped at what isn't already paid or pending.
  const openPaymentDialog = (course, type) => {
    const payable = getPayable(course);
    if (payable <= 0) {
      alert("This course's fee is already paid or awaiting the tutor's confirmation.");
      return;
    }
    setSelectedFeeId(course.feeId);
    setRemainingAmount(payable);
    setPaymentType(type);
    setAmount(type === "Full" ? payable.toString() : "");
    setReference("");
    setProof(null);
    setShowModal(true);
  };

  const sendPayment = async () => {
    if (!selectedFeeId) return alert("Payment fee record not found.");
    if (!amount || amount.trim() === "") return alert("Please enter amount.");

    const enteredAmount = parseFloat(amount);
    if (isNaN(enteredAmount) || enteredAmount <= 0) return alert("Please enter a valid amount.");
    if (enteredAmount > remainingAmount) return alert("Amount cannot be greater than the remaining fee.");

    if (!proof) return alert("Please attach the payment screenshot.");

    try {
      setSending(true);
      const response = await submitPayment(selectedFeeId, enteredAmount, reference, proof); // [FRIEND-B3]
      alert(response.data?.message || "Payment sent successfully.");
      setShowModal(false);
      setAmount("");
      setSelectedFeeId(null);
      setRemainingAmount(0);
      setPaymentType("");
      await loadFees();
    } catch (error) {
      console.error("Send payment error:", error);
      const data = error.response?.data;
      alert((typeof data === "string" ? data : data?.message) || "Payment failed.");
    } finally {
      setSending(false);
    }
  };

  const isChildView = !!routeStudentId;

  // In the child view the stat cards show that child's totals; otherwise all children.
  const statTotal = isChildView ? selectedChild?.totalFee : totalFee;
  const statPaid = isChildView ? selectedChild?.totalPaid : totalPaid;
  const statRemaining = isChildView ? selectedChild?.totalRemaining : totalRemaining;

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  };

  const content = (
    <>
      <div className="tdc-header tdc-header-center">
        <div>
          <h2 className="tdc-title">{isChildView ? "Fee" : "Fee Overview"}</h2>
          <p className="tdc-subtitle">
            {isChildView ? "Course fees for this child, what's paid and what's left" : "Fees for all your children"}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoWalletOutline />
          <p>Loading fee information...</p>
        </div>
      ) : (
        <>
          <div className="tso-stats pay-stats">
            <div className="tso-stat tso-stat-primary">
              <span className="tso-stat-icon"><IoReceiptOutline /></span>
              <div>
                <p className="tso-stat-label">Total Fee</p>
                <p className="tso-stat-value">Rs. {formatMoney(statTotal)}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoCheckmarkDoneCircleOutline /></span>
              <div>
                <p className="tso-stat-label">Paid</p>
                <p className="tso-stat-value">Rs. {formatMoney(statPaid)}</p>
              </div>
            </div>
            <div className="tso-stat">
              <span className="tso-stat-icon"><IoHourglassOutline /></span>
              <div>
                <p className="tso-stat-label">Remaining</p>
                <p className="tso-stat-value">Rs. {formatMoney(statRemaining)}</p>
              </div>
            </div>
          </div>

          {!isChildView && children.length > 0 && (
            <div className="pcf-picker">
              <span className="pcf-picker-label">Child</span>
              <select
                className="tas2-input pcf-select"
                value={selectedChild?.studentId || ""}
                onChange={(e) => setSelectedChild(children.find((c) => c.studentId === Number(e.target.value)))}
              >
                {children.map((child) => (
                  <option key={child.studentId} value={child.studentId}>{child.studentName}</option>
                ))}
              </select>
            </div>
          )}

          {selectedChild && (selectedChild.courses || []).length > 0 ? (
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
                  {selectedChild.courses.map((course) => {
                    const total = Number(course.totalFee || 0);
                    const paid = Number(course.paid || 0);
                    const remaining = Number(course.remaining || 0);
                    const pending = Number(course.pending || 0);
                    const payable = getPayable(course);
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
                          {pending > 0 && <div className="pcf-pending">+ Rs. {formatMoney(pending)} pending</div>}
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
                          {remaining > 0 && payable === 0 ? (
                            <span className="tas2-grade tas2-grade-c">Awaiting tutor confirmation</span>
                          ) : remaining > 0 ? (
                            <div className="tdc-actions">
                              <button className="tdc-btn tdc-btn-primary" onClick={() => openPaymentDialog(course, "Full")}>
                                <IoCashOutline /> Pay Full
                              </button>
                              <button className="tdc-btn tdc-btn-outline" onClick={() => openPaymentDialog(course, "Partial")}>
                                <IoWalletOutline /> Pay Partial
                              </button>
                            </div>
                          ) : (
                            <span className="tso-done-text"><IoCheckmarkCircle /> Paid</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : isChildView && !selectedChild ? (
            // children-fee only lists children whose fee_responsibility is ByParent.
            <div className="tdc-empty">
              <IoPeopleOutline />
              <p>This child pays their own fees — their fee details are on the student's own Fee &amp; Payments page.</p>
            </div>
          ) : (
            <div className="tdc-empty">
              <IoPeopleOutline />
              <p>{children.length === 0 ? "No children whose fees you pay are linked to your account." : "No course fees found for this child."}</p>
            </div>
          )}
        </>
      )}

      {!loading && <GroupFees parent studentId={routeStudentId} />}
      {/* [MARYAM-M1] */}
      {!loading && <PaymentHistory parent studentId={routeStudentId} />}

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
    </>
  );

  return isChildView ? (
    <ChildLayout studentId={routeStudentId} currentScreen="childfee" onNavigate={onNavigate}>
      {content}
    </ChildLayout>
  ) : (
    <ParentLayout currentScreen="parentchildfee" onNavigate={onNavigate}>
      {content}
    </ParentLayout>
  );
}

export default ParentChildFee;
