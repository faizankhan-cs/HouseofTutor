// [FRIEND-B1: Payment history]
import React, { useEffect, useState } from "react";
import api from "./friendApi";

// [MARYAM-M1] parent: all children's payments, or one child's when studentId is given
function PaymentHistory({ parent, studentId }) {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    api.get(parent ? "/Parent/children-payment-history" : "/Student/student-payment-history")
      .then((res) => setPayments(res.data.payments.filter((p) => !studentId || String(p.studentId) === String(studentId))))
      .catch((error) => console.error("Payment history error:", error));
  }, [parent, studentId]);

  if (payments.length === 0) return null;

  return (
    <>
      <h3 className="tsp-section">Payment history</h3>
      <div className="tdc-table-wrap">
        <table className="tdc-table">
          <thead>
            <tr>
              <th>Date</th>
              {parent && <th>Child</th>}
              <th>Course</th>
              <th className="tdc-col-left">Tutor</th>
              <th>Amount</th>
              <th>Type</th>
              <th>Tutor status</th>
              <th>Parent status</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.paymentId}>
                <td className="tdc-nowrap">{p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : "—"}</td>
                {parent && <td>{p.student}</td>}
                <td>{p.course}</td>
                <td className="tdc-col-left">{p.tutor}</td>
                <td className="tdc-nowrap">Rs. {Number(p.amount || 0).toLocaleString()}</td>
                <td>{p.paymentType || "—"}</td>
                <td>{p.tutorStatus || "—"}</td>
                <td>{p.parentStatus || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default PaymentHistory;
