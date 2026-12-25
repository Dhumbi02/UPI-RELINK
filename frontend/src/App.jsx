 
import { useState } from "react";
import {
  LayoutDashboard,
  Smartphone,
  FileText,
  Bell,
  ShieldCheck,
  HelpCircle,
  User,
  LogOut,
  Menu,
  Search,
} from "lucide-react";
import "./App.css";
import { session } from "./api";
import Login from "./pages/Login";
import CheckMobile from "./pages/CheckMobile";
import SubmitComplaint from "./pages/SubmitComplaint";
import { ComplaintStatus, Notifications } from "./pages/Lists";
import Help from "./pages/Help";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Check Mobile Number", icon: Smartphone },
  { name: "Submit Complaint", icon: FileText },
  { name: "Complaint Status", icon: ShieldCheck },
  { name: "Notifications", icon: Bell },
  { name: "AI Help", icon: HelpCircle },
  { name: "Profile", icon: User },
];

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [auth, setAuth] = useState(session.get);

  if (!auth) {
    return <Login onLogin={(value) => { session.set(value); setAuth(value); }} />;
  }

  const { user } = auth;
  const pages = {
    "Check Mobile Number": <CheckMobile />,
    "Submit Complaint": <SubmitComplaint user={user} />,
    "Complaint Status": <ComplaintStatus />,
    "Notifications": <Notifications user={user} />,
    "AI Help": <Help />,
    "Profile": (
      <div className="info-card">
        <h3>{user.name}</h3>
        <p>{user.mobile}</p>
        <p>{user.email}</p>
      </div>
    ),
  };

  return (
    <div className="app">
      <aside className={`sidebar ${menuOpen ? "show" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h2>UPI-RELINK</h2>
            <p>Identity Protection</p>
          </div>
        </div>

        <p className="section-label">MAIN MENU</p>

        <nav>
          {menuItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${
                activePage === name ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(name);
                setMenuOpen(false);
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => { session.clear(); setAuth(null); setActivePage("Dashboard"); }}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <Menu size={23} />
          </button>

          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search dashboard..." />
          </div>

          <div className="user-info">
            <div className="avatar">{user.name?.[0]?.toUpperCase() || "U"}</div>
            <div>
              <strong>{user.name || user.mobile}</strong>
              <p>UPI-RELINK Member</p>
            </div>
          </div>
        </header>

        <section className="content">
          <p className="eyebrow">USER PORTAL / {activePage.toUpperCase()}</p>
          <h1>{activePage}</h1>
          <p className="subtitle">
            Monitor mobile-number risks and manage your account securely.
          </p>

          {activePage === "Dashboard" ? (
            <>
              <div className="welcome-card">
                <div>
                  <p>WELCOME TO UPI-RELINK</p>
                  <h2>Protect your digital identity</h2>
                  <span>
                    Check mobile-number records and manage complaints in one place.
                  </span>
                </div>
                <ShieldCheck size={76} />
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span>Mobile Number Check</span>
                  <Smartphone size={24} />
                  <h3>Check Now</h3>
                  <button onClick={() => setActivePage("Check Mobile Number")}>
                    Check Number →
                  </button>
                </div>

                <div className="stat-card">
                  <span>Complaints</span>
                  <FileText size={24} />
                  <h3>Report an Issue</h3>
                  <button onClick={() => setActivePage("Submit Complaint")}>
                    Submit Complaint →
                  </button>
                </div>

                <div className="stat-card">
                  <span>Security</span>
                  <ShieldCheck size={24} />
                  <h3>Risk Monitoring</h3>
                  <button onClick={() => setActivePage("Complaint Status")}>
                    View Status →
                  </button>
                </div>
              </div>

              <div className="info-card">
                <h3>Quick Guide</h3>
                <p>1. Check a mobile number.</p>
                <p>2. Review the available record status.</p>
                <p>3. Submit a complaint if you need assistance.</p>
              </div>
            </>
          ) : (
            pages[activePage]
          )}
        </section>
      </main>
    </div>
  );
}

