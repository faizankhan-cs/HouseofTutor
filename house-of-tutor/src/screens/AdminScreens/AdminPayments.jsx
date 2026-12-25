// [FRIEND-B3] platform payments: totals, tutors, transactions, confirm and report
import React, { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import api, { errorText } from "../../components/friendApi";
import download from "../../components/download";

const money = (v) => `Rs. ${Number(v || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;

function AdminPayments({ onNavigate }) {
  const [overview, setOverview] = useState(null);
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState({ from: "", to: "", status: "", search: "" });

  const query = useCallback(() => {
    const p = new URLSearchParams();
    Object.entries(filter).forEach(([key, value]) => value && p.set(key, value));
    return p.toString();
  }, [filter]);

  const load = useCallback(() => {
    Promise.all([api.get("/AdminPayments/overview"), api.get(`/AdminPayments/transactions?pageSize=100&${query()}`)])
      .then(([a, b]) => {
        setOverview(a.data);
        setRows(b.data.items);
      })
      .catch((error) => console.error("Payments error:", errorText(error, error.message)));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmPayment = async (row) => {
    const reference = window.prompt(`Bank or wallet confirmation reference for ${row.transactionId}:`);
    if (!reference) return;
    try {
      await api.post(`/AdminPayments/transactions/${row.paymentId}/confirm`, { confirmationReference: reference });
      load();
    } catch (error) {
      alert(errorText(error, "Failed to confirm the payment."));
    }
  };

  const stats = overview && [
    ["Tutor earnings", money(overview.totalTutorEarnings)],
    ["Pending to tutors", money(overview.pendingTutorPayments)],
    ["Completed", `${money(overview.completedAmount)} (${overview.completedCount})`],
    ["Awaiting confirmation", `${money(overview.awaitingConfirmationAmount)} (${overview.awaitingConfirmationCount})`],
  ];

  return (
    <AdminLayout currentScreen="adminpayments" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Payments</h2>
          <p className="tdc-subtitle">All fee payments on the platform</p>
        </div>
      </div>

      {stats && (
        <div className="tso-stats pay-stats">
          {stats.map(([label, value]) => (
            <div className="tso-stat" key={label}>
              <div>
                <p className="tso-stat-label">{label}</p>
                <p className="tso-stat-value">{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "0 0 16px" }}>
        From <input type="date" className="tas2-input" value={filter.from} onChange={(e) => setFilter({ ...filter, from: e.target.value })} />
        To <input type="date" className="tas2-input" value={filter.to} onChange={(e) => setFilter({ ...filter, to: e.target.value })} />
        <select className="tas2-input" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All statuses</option>
          {["Processing", "Paid", "Failed"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input className="tas2-input" placeholder="Search tutor or reference" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        <button className="tdc-btn tdc-btn-outline" onClick={() => download(`/AdminPayments/report?format=pdf&${query()}`, "payments.pdf")}>Download PDF</button>
        <button className="tdc-btn tdc-btn-outline" onClick={() => download(`/AdminPayments/report?format=xlsx&${query()}`, "payments.xlsx")}>Download Excel</button>
      </div>

      <div className="tdc-table-wrap">
        <table className="tdc-table">
          <thead>
            <tr><th>Transaction</th><th>Date</th><th>Tutor</th><th>Student</th><th>Subject</th><th>Amount</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="8">No payments.</td></tr>}
            {rows.map((t) => (
              <tr key={t.paymentId}>
                <td className="tdc-nowrap">{t.transactionId}</td>
                <td className="tdc-nowrap">{t.transactionDate ? new Date(t.transactionDate).toLocaleDateString("en-GB") : "—"}</td>
                <td>{t.tutor}</td>
                <td>{t.student}</td>
                <td>{t.subject}</td>
                <td className="tdc-nowrap">{money(t.netAmount)}</td>
                <td>{t.status}</td>
                <td>{t.status === "Processing" && <button className="tdc-btn tdc-btn-primary" onClick={() => confirmPayment(t)}>Confirm</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {overview?.tutors?.length > 0 && (
        <>
          <h3 className="tsp-section">Tutors</h3>
          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead><tr><th>Tutor</th><th>Classes</th><th>Earnings</th><th>Received</th><th>Pending</th></tr></thead>
              <tbody>
                {overview.tutors.map((t) => (
                  <tr key={t.tutorId}>
                    <td>{t.name}</td>
                    <td>{t.completedClasses}</td>
                    <td>{money(t.totalEarnings)}</td>
                    <td>{money(t.received)}</td>
                    <td>{money(t.pending)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export default AdminPayments;
