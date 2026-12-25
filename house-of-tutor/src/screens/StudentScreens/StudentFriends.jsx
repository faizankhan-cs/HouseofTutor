import React, { useEffect, useState } from "react";
import {
  IoPersonAddOutline, IoPeopleOutline, IoCheckmarkCircle, IoCloseCircle,
  IoSearchOutline, IoTimeOutline, IoCallOutline, IoCheckmarkCircleOutline,
} from "react-icons/io5";
import StudentLayout from "../../components/StudentLayout";
import { API_STUDENT } from "../../assets/config";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const formatDate = (d) => {
  if (!d) return "N/A";
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const getInitials = (name) => {
  if (!name) return "?";
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
};

function StudentFriends({ onNavigate }) {
  const [tab, setTab] = useState("requests");
  const [requests, setRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add friend modal
  const [showAdd, setShowAdd] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [reqRes, friendRes] = await Promise.all([
        fetch(`${API_STUDENT}/friend-requests`, { headers: authHeaders() }),
        fetch(`${API_STUDENT}/all-friends`, { headers: authHeaders() }),
      ]);
      const reqData = await reqRes.json();
      const friendData = await friendRes.json();
      setRequests(reqRes.ok && Array.isArray(reqData.requests) ? reqData.requests : []);
      setFriends(friendRes.ok && Array.isArray(friendData.friends) ? friendData.friends : []);
    } catch (error) {
      console.error("Friends load error:", error);
    } finally {
      setLoading(false);
    }
  };

  const respond = async (friendshipId, action) => {
    try {
      const res = await fetch(`${API_STUDENT}/${action}-friend-request`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ friendshipId }),
      });
      const data = await res.json();
      if (res.ok) {
        loadAll();
      } else {
        alert(data.message || "Action failed");
      }
    } catch (error) {
      console.error("Friend request action error:", error);
      alert("Network error");
    }
  };

  const searchStudents = async () => {
    try {
      setSearching(true);
      const res = await fetch(
        `${API_STUDENT}/search-students?name=${encodeURIComponent(searchText.trim())}`,
        { headers: authHeaders() }
      );
      const data = await res.json();
      setResults(res.ok && Array.isArray(data.students) ? data.students : []);
      setSearched(true);
    } catch (error) {
      console.error("Search students error:", error);
    } finally {
      setSearching(false);
    }
  };

  const addFriend = async (studentId) => {
    try {
      const res = await fetch(`${API_STUDENT}/add-friend`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ friendStudentId: studentId }),
      });
      const data = await res.json();
      if (res.ok) {
        searchStudents();
        loadAll();
      } else {
        alert(data.message || "Could not send friend request");
      }
    } catch (error) {
      console.error("Add friend error:", error);
      alert("Network error");
    }
  };

  const closeAdd = () => {
    setShowAdd(false);
    setSearchText("");
    setResults([]);
    setSearched(false);
  };

  const renderRelation = (s) => {
    if (s.relationshipStatus === "Accepted") {
      return <span className="sfr-badge"><IoPeopleOutline /> Friend</span>;
    }
    if (s.relationshipStatus === "PendingSent") {
      return <span className="sfr-badge sfr-badge-muted"><IoTimeOutline /> Request Sent</span>;
    }
    if (s.relationshipStatus === "PendingReceived") {
      return <span className="sfr-badge sfr-badge-muted">Sent you a request</span>;
    }
    if (s.relationshipStatus === "Blocked") {
      return <span className="sfr-badge sfr-badge-muted">Unavailable</span>;
    }
    return (
      <button className="tdc-btn tdc-btn-primary" onClick={() => addFriend(s.studentId)}>
        <IoPersonAddOutline /> Add Friend
      </button>
    );
  };

  return (
    <StudentLayout currentScreen="studentfriends" onNavigate={onNavigate}>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">My Friends</h2>
          <p className="tdc-subtitle">Manage your friend requests and friends</p>
        </div>
        <button className="tdc-btn tdc-btn-primary" onClick={() => setShowAdd(true)}>
          <IoPersonAddOutline /> Add Friend
        </button>
      </div>

      <div className="sfr-tabs">
        <button
          className={`sfr-tab ${tab === "requests" ? "sfr-tab-active" : ""}`}
          onClick={() => setTab("requests")}
        >
          <IoPersonAddOutline /> Friend Requests
          <span className="sfr-tab-count">{requests.length}</span>
        </button>
        <button
          className={`sfr-tab ${tab === "list" ? "sfr-tab-active" : ""}`}
          onClick={() => setTab("list")}
        >
          <IoPeopleOutline /> Friend List
          <span className="sfr-tab-count">{friends.length}</span>
        </button>
      </div>

      {loading ? (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>Loading friends...</p>
        </div>
      ) : tab === "requests" ? (
        requests.length > 0 ? (
          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th className="tdc-col-left">Student</th>
                  <th>Email</th>
                  <th>Requested</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.friendshipId}>
                    <td className="tdc-col-left">
                      <div className="tdc-student">
                        <div className="tdc-avatar">{getInitials(r.senderName)}</div>
                        <span className="tdc-name">{r.senderName}</span>
                      </div>
                    </td>
                    <td>{r.senderEmail}</td>
                    <td className="tdc-nowrap">
                      <span className="tdc-time"><IoTimeOutline /> {formatDate(r.requestedDate)}</span>
                    </td>
                    <td className="tdc-nowrap">
                      <div className="tdc-actions">
                        <button
                          className="tdc-btn tdc-btn-primary"
                          onClick={() => respond(r.friendshipId, "accept")}
                        >
                          <IoCheckmarkCircle /> Accept
                        </button>
                        <button
                          className="tdc-btn tdc-btn-danger"
                          onClick={() => respond(r.friendshipId, "reject")}
                        >
                          <IoCloseCircle /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="tdc-empty">
            <IoPersonAddOutline />
            <p>You don't have any pending friend requests.</p>
          </div>
        )
      ) : friends.length > 0 ? (
        <div className="tdc-table-wrap">
          <table className="tdc-table">
            <thead>
              <tr>
                <th className="tdc-col-left">Friend</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Friends Since</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {friends.map((f) => (
                <tr key={f.friendshipId}>
                  <td className="tdc-col-left">
                    <div className="tdc-student">
                      <div className="tdc-avatar">{getInitials(f.friendName)}</div>
                      <span className="tdc-name">{f.friendName}</span>
                    </div>
                  </td>
                  <td>{f.friendEmail}</td>
                  <td className="tdc-nowrap">
                    <span className="tdc-time"><IoCallOutline /> {f.friendPhone || "N/A"}</span>
                  </td>
                  <td className="tdc-nowrap">
                    <span className="sfr-since">
                      <IoCheckmarkCircleOutline /> {formatDate(f.acceptedDate)}
                    </span>
                  </td>
                  <td>
                    <span className="sfr-badge"><IoPeopleOutline /> Friend</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tdc-empty">
          <IoPeopleOutline />
          <p>You haven't added any friends yet.</p>
        </div>
      )}

      {showAdd && (
        <div className="custom-modal-overlay" onClick={closeAdd}>
          <div className="custom-modal sfr-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="scl-modal-title">Add Friend</h3>

            <div className="tas2-search sfr-modal-search">
              <IoSearchOutline />
              <input
                type="text"
                placeholder="Search students by name..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchStudents()}
                autoFocus
              />
            </div>
            <button
              className="td-save-btn"
              onClick={searchStudents}
              disabled={searching || !searchText.trim()}
            >
              {searching ? "Searching..." : "Search"}
            </button>

            <div className="sfr-results">
              {searched && results.length === 0 && (
                <p className="no-data">No students found.</p>
              )}
              {results.map((s) => (
                <div key={s.studentId} className="sfr-result-row">
                  <div className="tdc-student">
                    <div className="tdc-avatar">{getInitials(s.fullName)}</div>
                    <div>
                      <div className="tdc-name">{s.fullName}</div>
                      <div className="tas2-muted">{s.email}</div>
                    </div>
                  </div>
                  {renderRelation(s)}
                </div>
              ))}
            </div>

            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={closeAdd}>Close</button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}

export default StudentFriends;
