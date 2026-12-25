// [FRIEND-B7] titled table in the app's usual style
import React from "react";

function DataTable({ title, headers, rows, empty = "Nothing to show." }) {
  return (
    <div className="bku-section">
      {title && <div className="bku-section-head"><h3 className="bku-section-title">{title}</h3></div>}
      <div className="tdc-table-wrap bku-wrap">
        <table className="tdc-table">
          <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={headers.length}>{empty}</td></tr>}
            {rows.map((cells, i) => <tr key={i}>{cells.map((c, j) => <td key={j}>{c ?? "-"}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
