import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminAPI } from "../../api";

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await adminAPI.login({ username, password });
      onLogin(res.data);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "登录失败");
    }
  };

  return (
    <div className="admin-login">
      <div className="login-box">
        <div className="login-logo">
          <span className="logo-icon">🚄</span>
          <h1>铁旅融合·乐游中国</h1>
          <p>运营管理后台</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>用户名</label>
            <input
              type="text"
              className="form-control"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>密码</label>
            <input
              type="password"
              className="form-control"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="login-error">{error}</p>}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
          >
            登 录
          </button>
        </form>
        <p className="login-tip">默认账号：admin / admin123</p>
      </div>
      <style>{`
        .admin-login {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%);
        }
        .login-box {
          background: white;
          padding: 40px;
          border-radius: 16px;
          width: 400px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .login-logo {
          text-align: center;
          margin-bottom: 32px;
        }
        .logo-icon {
          font-size: 48px;
          display: block;
          margin-bottom: 12px;
        }
        .login-logo h1 {
          font-size: 22px;
          color: #1e40af;
          margin-bottom: 6px;
        }
        .login-logo p {
          color: #6b7280;
          font-size: 14px;
        }
        .login-error {
          color: #ef4444;
          font-size: 13px;
          margin-bottom: 16px;
          padding: 8px 12px;
          background: #fef2f2;
          border-radius: 6px;
        }
        .login-tip {
          text-align: center;
          margin-top: 20px;
          color: #9ca3af;
          font-size: 12px;
        }
      `}</style>
    </div>
  );
}

export default Login;
