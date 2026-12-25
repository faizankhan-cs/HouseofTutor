// [FRIEND-B3] tutor earnings, payments received and statements
import React, { useCallback, useEffect, useState } from "react";
import TeacherLayout from "../../components/TeacherLayout";
import api, { errorText } from "../../components/friendApi";
import download from "../../components/download";

const money = (v) => `Rs. ${Number(v || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;

function TeacherEarnings({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [lines, setLines] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [series, setSeries] = useState([]);
  const [filter, setFilter] = useState({ from: "", to: "", granularity: "monthly" });

  const query = useCallback(() => {
    const p = new URLSearchParams();
    if (filter.from) p.set("from", filter.from);
    if (filter.to) p.set("to", filter.to);
    return p.toString();
  }, [filter.from, filter.to]);

  useEffect(() => {
    api.get("/Earnings/summary")
      .then((res) => setSummary(res.data))
      .catch((error) => alert(errorText(error, "Failed to load earnings.")));
  }, []);

  useEffect(() => {
    const q = query();
    Promise.all([
      api.get(`/Earnings/breakdown?pageSize=100&${q}`),
      api.get(`/Earnings/transactions?pageSize=100&${q}`),
      api.get(`/Earnings/report?granularity=${filter.granularity}&${q}`),
    ])
      .then(([a, b, c]) => {
        setLines(a.data.items);
        setTransactions(b.data.items);
        setSeries(c.data.series);
      })
      .catch((error) => alert(errorText(error, "Failed to load earnings.")));
  }, [query, filter.granularity]);

  const stats = summary && [
    ["Total earnings", money(summary.totalEarnings)],
    ["Received", money(summary.receivedPayments)],
    ["Pending", money(summary.pendingPayments)],
    ["This month", money(summary.thisMonthEarnings)],
    ["Completed classes", summary.completedClasses],
  ];

  const table = (title, headers, rows) => (
    <div className="bku-section">
      <div className="bku-section-head"><h3 className="bku-section-title">{title}</h3></div>
      <div className="tdc-table-wrap bku-wrap" style={{ maxHeight: 360, overflowY: "auto" }}>
        <table className="tdc-table">
          <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={headers.length}>Nothing to show.</td></tr>}
            {rows.map((cells, i) => <tr key={i}>{cells.map((c, j) => <td key={j}>{c ?? "—"}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );

  // the series rows come with their own field names; show them as they are
  const seriesKeys = series[0] ? Object.keys(series[0]) : [];
  const words = (key) => key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

  return (
    <TeacherLayout currentScreen="teacherearnings" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Earnings</h2>
          <p className="tdc-subtitle">What you have earned from completed classes and what has been paid</p>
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
        <select className="tas2-input" value={filter.granularity} onChange={(e) => setFilter({ ...filter, granularity: e.target.value })}>
          {["daily", "weekly", "monthly", "yearly"].map((g) => <option key={g} value={g}>{words(g)}</option>)}
        </select>
        <button className="tdc-btn tdc-btn-outline" onClick={() => download(`/Earnings/statement?format=pdf&${query()}`, "statement.pdf")}>Download PDF</button>
        <button className="tdc-btn tdc-btn-outline" onClick={() => download(`/Earnings/statement?format=xlsx&${query()}`, "statement.xlsx")}>Download Excel</button>
      </div>

      {table("Classes", ["Date", "Student", "Subject", "Time", "Amount", "Paid", "Status"],
        lines.map((l) => [l.classDate, l.student, l.subject, l.classTime, money(l.amount), money(l.paidAmount), l.status]))}
      {table("Transactions", ["Transaction", "Date", "Student", "Subject", "Amount", "Status"],
        transactions.map((t) => [t.transactionId, t.transactionDate && new Date(t.transactionDate).toLocaleDateString("en-GB"), t.student, t.subject, money(t.netAmount), t.status]))}
      {table("Totals by period", seriesKeys.map(words), series.map((row) => seriesKeys.map((k) => String(row[k]))))}
    </TeacherLayout>
  );
}

export default TeacherEarnings;
