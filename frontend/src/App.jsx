import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Home from "./pages/Home";
import Activities from "./pages/Activities";
import ActivityDetail from "./pages/ActivityDetail";
import Rewards from "./pages/Rewards";
import Profile from "./pages/Profile";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminActivities from "./pages/admin/Activities";
import AdminReviews from "./pages/admin/Reviews";
import AdminRewards from "./pages/admin/Rewards";
import AdminCoupons from "./pages/admin/Coupons";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("tielv_user");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    const savedAdmin = localStorage.getItem("tielv_admin");
    if (savedAdmin) {
      setAdmin(JSON.parse(savedAdmin));
    }
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem("tielv_user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("tielv_user");
    navigate("/");
  };

  const handleAdminLogin = (adminData) => {
    setAdmin(adminData);
    localStorage.setItem("tielv_admin", JSON.stringify(adminData));
  };

  const handleAdminLogout = () => {
    setAdmin(null);
    localStorage.removeItem("tielv_admin");
    navigate("/admin/login");
  };

  const isAdminRoute = location.pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <div className="admin-app">
        <Routes>
          <Route
            path="/admin/login"
            element={<AdminLogin onLogin={handleAdminLogin} />}
          />
          <Route
            path="/admin/dashboard"
            element={
              admin ? (
                <AdminLayout admin={admin} onLogout={handleAdminLogout}>
                  <AdminDashboard />
                </AdminLayout>
              ) : (
                <AdminLogin onLogin={handleAdminLogin} />
              )
            }
          />
          <Route
            path="/admin/activities"
            element={
              admin ? (
                <AdminLayout admin={admin} onLogout={handleAdminLogout}>
                  <AdminActivities />
                </AdminLayout>
              ) : (
                <AdminLogin onLogin={handleAdminLogin} />
              )
            }
          />
          <Route
            path="/admin/reviews"
            element={
              admin ? (
                <AdminLayout admin={admin} onLogout={handleAdminLogout}>
                  <AdminReviews />
                </AdminLayout>
              ) : (
                <AdminLogin onLogin={handleAdminLogin} />
              )
            }
          />
          <Route
            path="/admin/rewards"
            element={
              admin ? (
                <AdminLayout admin={admin} onLogout={handleAdminLogout}>
                  <AdminRewards />
                </AdminLayout>
              ) : (
                <AdminLogin onLogin={handleAdminLogin} />
              )
            }
          />
          <Route
            path="/admin/coupons"
            element={
              admin ? (
                <AdminLayout admin={admin} onLogout={handleAdminLogout}>
                  <AdminCoupons />
                </AdminLayout>
              ) : (
                <AdminLogin onLogin={handleAdminLogin} />
              )
            }
          />
        </Routes>
        <style>{`
          .admin-app {
            min-height: 100vh;
            background: #f0f2f5;
          }
          .admin-layout {
            display: flex;
            min-height: 100vh;
          }
          .admin-sidebar {
            width: 220px;
            background: linear-gradient(180deg, #1e3a8a 0%, #1e40af 100%);
            color: white;
            padding: 20px 0;
            flex-shrink: 0;
          }
          .admin-logo {
            padding: 0 20px 20px;
            font-size: 18px;
            font-weight: 700;
            border-bottom: 1px solid rgba(255,255,255,0.2);
            margin-bottom: 20px;
          }
          .admin-nav a {
            display: block;
            padding: 12px 20px;
            color: rgba(255,255,255,0.8);
            transition: all 0.3s;
          }
          .admin-nav a:hover, .admin-nav a.active {
            background: rgba(255,255,255,0.15);
            color: white;
          }
          .admin-main {
            flex: 1;
            display: flex;
            flex-direction: column;
          }
          .admin-header {
            background: white;
            padding: 16px 24px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.06);
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .admin-content {
            flex: 1;
            padding: 24px;
          }
          .admin-user {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .admin-user span {
            color: #6b7280;
          }
          .admin-user button {
            background: #f3f4f6;
            color: #374151;
            padding: 6px 16px;
            border-radius: 6px;
            font-size: 13px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="site-header">
        <div className="container flex-between" style={{ height: "64px" }}>
          <Link to="/" className="logo">
            <span className="logo-icon">🚄</span>
            <span className="logo-text">铁旅融合·乐游中国</span>
          </Link>
          <nav className="main-nav">
            <Link to="/" className={location.pathname === "/" ? "active" : ""}>
              首页
            </Link>
            <Link
              to="/activities"
              className={
                location.pathname.startsWith("/activities") ? "active" : ""
              }
            >
              活动中心
            </Link>
            <Link
              to="/rewards"
              className={
                location.pathname.startsWith("/rewards") ? "active" : ""
              }
            >
              积分商城
            </Link>
          </nav>
          <div className="header-right">
            {currentUser ? (
              <div className="user-menu">
                <Link to="/profile" className="user-info">
                  <img src={currentUser.avatar} alt="" className="avatar" />
                  <span>{currentUser.nickname}</span>
                  <span className="points-badge">
                    {currentUser.points} 积分
                  </span>
                </Link>
                <button className="logout-btn" onClick={handleLogout}>
                  退出
                </button>
              </div>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  handleLogin({
                    id: 1,
                    username: "traveler001",
                    nickname: "行走的风景",
                    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
                    points: 850,
                  });
                }}
              >
                登录/注册
              </button>
            )}
          </div>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} />} />
          <Route path="/activities" element={<Activities />} />
          <Route
            path="/activities/:id"
            element={
              <ActivityDetail
                currentUser={currentUser}
                onUserUpdate={setCurrentUser}
              />
            }
          />
          <Route
            path="/rewards"
            element={
              <Rewards
                currentUser={currentUser}
                onUserUpdate={setCurrentUser}
              />
            }
          />
          <Route
            path="/profile"
            element={<Profile currentUser={currentUser} />}
          />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>© 2026 铁旅融合·乐游中国 品牌运营平台</p>
        </div>
      </footer>

      <style>{`
        .site-header {
          background: white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 20px;
          font-weight: 700;
          color: #1e40af;
        }
        .logo-icon {
          font-size: 28px;
        }
        .main-nav {
          display: flex;
          gap: 32px;
        }
        .main-nav a {
          font-size: 15px;
          color: #4b5563;
          font-weight: 500;
          transition: color 0.3s;
          padding: 20px 0;
          position: relative;
        }
        .main-nav a:hover, .main-nav a.active {
          color: #2563eb;
        }
        .main-nav a.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: #3b82f6;
          border-radius: 2px;
        }
        .user-menu {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .user-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #e5e7eb;
        }
        .points-badge {
          background: #fef3c7;
          color: #d97706;
          padding: 3px 10px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
        }
        .logout-btn {
          background: #f3f4f6;
          color: #6b7280;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 13px;
        }
        .logout-btn:hover {
          background: #e5e7eb;
        }
        main {
          min-height: calc(100vh - 64px - 80px);
        }
        .site-footer {
          background: #1f2937;
          color: #9ca3af;
          padding: 30px 0;
          text-align: center;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}

function AdminLayout({ children, admin, onLogout }) {
  const location = useLocation();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">🚄 铁旅运营后台</div>
        <nav className="admin-nav">
          <Link
            to="/admin/dashboard"
            className={location.pathname === "/admin/dashboard" ? "active" : ""}
          >
            📊 数据看板
          </Link>
          <Link
            to="/admin/activities"
            className={
              location.pathname.startsWith("/admin/activities") ? "active" : ""
            }
          >
            🎫 活动管理
          </Link>
          <Link
            to="/admin/reviews"
            className={
              location.pathname.startsWith("/admin/reviews") ? "active" : ""
            }
          >
            ✅ 审核管理
          </Link>
          <Link
            to="/admin/rewards"
            className={
              location.pathname.startsWith("/admin/rewards") ? "active" : ""
            }
          >
            🎁 奖励管理
          </Link>
          <Link
            to="/admin/coupons"
            className={
              location.pathname.startsWith("/admin/coupons") ? "active" : ""
            }
          >
            🎟️ 优惠券管理
          </Link>
        </nav>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          <h2 style={{ fontSize: "18px", fontWeight: 600 }}>运营管理后台</h2>
          <div className="admin-user">
            <span>管理员：{admin?.username}</span>
            <button onClick={onLogout}>退出</button>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}

export default App;
