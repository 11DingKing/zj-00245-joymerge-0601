import React, { useState, useEffect } from "react";
import { couponsAPI, statsAPI } from "../../api";

function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [stats, setStats] = useState({});
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [verifyNote, setVerifyNote] = useState("");
  const [searchCode, setSearchCode] = useState("");

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      const [couponRes, statsRes] = await Promise.all([
        couponsAPI.getAll(activeTab !== "all" ? { status: activeTab } : {}),
        statsAPI.getCoupons(),
      ]);
      setCoupons(couponRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error("加载数据失败", err);
    }
  };

  const handleSearch = async () => {
    if (!searchCode.trim()) {
      loadData();
      return;
    }
    try {
      const res = await couponsAPI.getAll();
      const filtered = res.data.filter((c) =>
        c.coupon_code.toLowerCase().includes(searchCode.toLowerCase()),
      );
      setCoupons(filtered);
    } catch (err) {
      console.error("搜索失败", err);
    }
  };

  const openVerifyModal = (coupon) => {
    setSelectedCoupon(coupon);
    setVerifyNote("");
    setShowVerifyModal(true);
  };

  const handleVerify = async () => {
    if (!selectedCoupon) return;
    try {
      await couponsAPI.verify(selectedCoupon.id, { verify_note: verifyNote });
      alert("核销成功！");
      setShowVerifyModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || "核销失败");
    }
  };

  const getStatusLabel = (status) => {
    const statuses = {
      pending: "待使用",
      used: "已使用",
      expired: "已过期",
    };
    return statuses[status] || status;
  };

  const getStatusClass = (status) => {
    const classes = {
      pending: "approved",
      used: "ended",
      expired: "rejected",
    };
    return classes[status] || "";
  };

  const tabOptions = [
    { value: "all", label: "全部" },
    { value: "pending", label: "待使用" },
    { value: "used", label: "已使用" },
    { value: "expired", label: "已过期" },
  ];

  return (
    <div className="admin-coupons">
      <h2 className="page-title">优惠券管理</h2>

      <div className="coupon-stats-grid">
        <div className="stats-card primary">
          <div className="stats-value">{stats.totalIssued || 0}</div>
          <div className="stats-label">累计发放</div>
        </div>
        <div className="stats-card success">
          <div className="stats-value">{stats.totalUsed || 0}</div>
          <div className="stats-label">已核销</div>
        </div>
        <div className="stats-card warning">
          <div className="stats-value">{stats.totalPending || 0}</div>
          <div className="stats-label">待使用</div>
        </div>
        <div className="stats-card danger">
          <div className="stats-value">{stats.totalExpired || 0}</div>
          <div className="stats-label">已过期</div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3 className="section-title">按券种统计</h3>
        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>券种</th>
                <th>所需积分</th>
                <th>发放数</th>
                <th>已核销</th>
                <th>待使用</th>
                <th>已过期</th>
              </tr>
            </thead>
            <tbody>
              {stats.byReward?.map((item) => (
                <tr key={item.id}>
                  <td className="font-bold">{item.name}</td>
                  <td>{item.points_cost}</td>
                  <td>{item.issued_count}</td>
                  <td className="text-success">{item.used_count}</td>
                  <td className="text-warning">{item.pending_count}</td>
                  <td className="text-danger">{item.expired_count}</td>
                </tr>
              ))}
              {(!stats.byReward || stats.byReward.length === 0) && (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    暂无数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="page-header-row">
          <h3 className="section-title" style={{ margin: 0 }}>
            优惠券列表
          </h3>
          <div className="search-box">
            <input
              type="text"
              className="form-control"
              placeholder="输入券码搜索..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              style={{ width: "240px", marginRight: "8px" }}
            />
            <button className="btn btn-primary btn-sm" onClick={handleSearch}>
              搜索
            </button>
          </div>
        </div>

        <div className="tabs" style={{ marginBottom: "16px" }}>
          {tabOptions.map((opt) => (
            <div
              key={opt.value}
              className={`tab-item ${activeTab === opt.value ? "active" : ""}`}
              onClick={() => setActiveTab(opt.value)}
            >
              {opt.label}
            </div>
          ))}
        </div>

        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>券码</th>
                <th>用户</th>
                <th>券种</th>
                <th>状态</th>
                <th>有效期至</th>
                <th>使用时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td>
                    <span className="coupon-code-text">{coupon.coupon_code}</span>
                  </td>
                  <td>{coupon.user_nickname || coupon.user_username}</td>
                  <td>{coupon.reward_name}</td>
                  <td>
                    <span className={`badge badge-${getStatusClass(coupon.status)}`}>
                      {getStatusLabel(coupon.status)}
                    </span>
                  </td>
                  <td className="text-sm">{coupon.expire_date}</td>
                  <td className="text-sm text-muted">
                    {coupon.used_at || "-"}
                  </td>
                  <td>
                    {coupon.status === "pending" && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => openVerifyModal(coupon)}
                      >
                        核销
                      </button>
                    )}
                    {coupon.status === "used" && coupon.verify_note && (
                      <span
                        className="text-sm text-muted"
                        title={coupon.verify_note}
                      >
                        备注: {coupon.verify_note.slice(0, 10)}...
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center text-muted">
                    暂无数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showVerifyModal && selectedCoupon && (
        <div className="modal-overlay" onClick={() => setShowVerifyModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">核销优惠券</h3>
              <button
                className="modal-close"
                onClick={() => setShowVerifyModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="verify-coupon-info">
                <div className="verify-coupon-code">
                  <span className="label">券码：</span>
                  <span className="code">{selectedCoupon.coupon_code}</span>
                </div>
                <div className="verify-coupon-row">
                  <span className="label">券种：</span>
                  <span>{selectedCoupon.reward_name}</span>
                </div>
                <div className="verify-coupon-row">
                  <span className="label">用户：</span>
                  <span>
                    {selectedCoupon.user_nickname || selectedCoupon.user_username}
                  </span>
                </div>
                <div className="verify-coupon-row">
                  <span className="label">有效期至：</span>
                  <span>{selectedCoupon.expire_date}</span>
                </div>
              </div>

              <div className="form-group">
                <label>核销备注（选填）</label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="请输入核销备注信息..."
                  value={verifyNote}
                  onChange={(e) => setVerifyNote(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowVerifyModal(false)}
              >
                取消
              </button>
              <button type="button" className="btn btn-primary" onClick={handleVerify}>
                确认核销
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .page-title {
          font-size: 24px;
          margin-bottom: 24px;
          color: #1f2937;
        }
        .coupon-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 24px;
        }
        .stats-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          border-left: 4px solid #e5e7eb;
        }
        .stats-card.primary { border-left-color: #3b82f6; }
        .stats-card.success { border-left-color: #10b981; }
        .stats-card.warning { border-left-color: #f59e0b; }
        .stats-card.danger { border-left-color: #ef4444; }
        .stats-value {
          font-size: 32px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 8px;
        }
        .stats-card.primary .stats-value { color: #3b82f6; }
        .stats-card.success .stats-value { color: #10b981; }
        .stats-card.warning .stats-value { color: #f59e0b; }
        .stats-card.danger .stats-value { color: #ef4444; }
        .stats-label {
          font-size: 14px;
          color: #6b7280;
        }
        .dashboard-section {
          background: white;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .section-title {
          font-size: 18px;
          margin-bottom: 20px;
          color: #1f2937;
          padding-bottom: 12px;
          border-bottom: 2px solid #f3f4f6;
        }
        .page-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .search-box {
          display: flex;
          align-items: center;
        }
        .data-table {
          overflow-x: auto;
        }
        .coupon-code-text {
          font-family: monospace;
          font-weight: 600;
          color: #1e40af;
          background: #eff6ff;
          padding: 2px 8px;
          border-radius: 4px;
        }
        .text-success { color: #10b981; }
        .text-warning { color: #f59e0b; }
        .text-danger { color: #ef4444; }
        .text-muted { color: #9ca3af; }
        .text-center { text-align: center; }
        .verify-coupon-info {
          background: #f9fafb;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 20px;
        }
        .verify-coupon-code {
          display: flex;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid #e5e7eb;
        }
        .verify-coupon-code .label {
          font-size: 14px;
          color: #6b7280;
          margin-right: 8px;
        }
        .verify-coupon-code .code {
          font-family: monospace;
          font-size: 20px;
          font-weight: 700;
          color: #1e40af;
          background: #eff6ff;
          padding: 4px 12px;
          border-radius: 4px;
          letter-spacing: 1px;
        }
        .verify-coupon-row {
          display: flex;
          align-items: center;
          margin-bottom: 8px;
        }
        .verify-coupon-row .label {
          font-size: 14px;
          color: #6b7280;
          width: 80px;
        }
        @media (max-width: 1024px) {
          .coupon-stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}

export default Coupons;
