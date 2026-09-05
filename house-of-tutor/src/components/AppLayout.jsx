import React from "react";
import "../App.css";

function Layout({ children }) {
  return (
    <>
      <header className="app-header">
        {/* <img src="/House of Tutor.png" alt="House of Tutor Logo" /> */}
      </header>

      <div className="page-wrapper">
        {children}
      </div>

      <footer className="app-footer">
        <p className="app-footer-text">© 2025 House of Tutor. All rights reserved.</p>
      </footer>
    </>
  );
}

export default Layout;