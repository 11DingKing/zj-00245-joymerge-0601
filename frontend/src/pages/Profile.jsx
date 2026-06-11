import React, { useState, useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  participationsAPI,
  redemptionsAPI,
  couponsAPI,
  waitlistsAPI,
} from "../api";

function Profile({ currentUser }) {
  const [activeTab, setActiveTab] = useState("activities");
  const [participations, setParticipations] = useState([]);
  const [waitlists, setWaitlists] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);

  useEffect(() => {
    if (currentUser) {
      loadParticipations();
      loadWaitlists();
      loadRedemptions();
      loadCoupons();
    }
  }, [currentUser, activeTab]);

  const loadParticipations = async () => {
    try {
      const res = await participationsAPI.getAll({ userId: currentUser.id });
      setParticipations(res.data);
    } catch (err) {
      console.error("加载参与记录失败", err);
    }
  };

  const loadWaitlists = async () => {
    try {
      const res = await waitlistsAPI.getAll({ userId: currentUser.id });
      setWaitlists(res.data);
    } catch (err) {
      console.error("加载候补记录失败", err);
    }
  };

  const loadRedemptions = async () => {
    try {
      const res = await redemptionsAPI.getAll({ userId: currentUser.id });
      setRedemptions(res.data);
    } catch (err) {
      console.error("加载兑换记录失败", err);
    }
  };

  const loadCoupons = async () => {
    try {
      const res = await couponsAPI.getAll({ userId: currentUser.id });
      setCoupons(res.data);
    } catch (err) {
      console.error("加载优惠券失败", err);
    }
  };

  const getTypeLabel = (type) => {
    const types = {
      checkin: "打卡集章",
      strategy: "攻略征集",
      story: "故事分享",
    };
    return types[type] || type;
  };

  const getStatusLabel = (status) => {
    const statuses = {
      pending: "待审核",
      approved: "已通过",
      rejected: "已拒绝",
      cancelled: "已取消",
    };
    return statuses[status] || status;
  };

  const getWaitlistStatusLabel = (status) => {
    const statuses = {
      waiting: "候补中",
      promoted: "已补位",
      closed: "已关闭",
    };
    return statuses[status] || status;
  };

  const getCouponStatusLabel = (status) => {
    const statuses = {
      pending: "待使用",
      used: "已使用",
      expired: "已过期",
    };
    return statuses[status] || status;
  };

  const getCouponStatusClass = (status) => {
    const classes = {
      pending: "coupon-pending",
      used: "coupon-used",
      expired: "coupon-expired",
    };
    return classes[status] || "";
  };

  const openCouponDetail = (coupon) => {
    setSelectedCoupon(coupon);
    setShowCouponModal(true);
  };

  const copyCouponCode = () => {
    if (selectedCoupon) {
      navigator.clipboard.writeText(selectedCoupon.coupon_code);
      alert("券码已复制");
    }
  };

  if (!currentUser) {
    return <Navigate to="/" />;
  }

  const pendingCount = coupons.filter((c) => c.status === "pending").length;
  const usedCount = coupons.filter((c) => c.status === "used").length;
  const expiredCount = coupons.filter((c) => c.status === "expired").length;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="container">
          <div className="profile-info">
            <img src={currentUser.avatar} alt="" className="profile-avatar" />
            <div className="profile-meta">
              <h2>{currentUser.nickname}</h2>
              <p className="username">@{currentUser.username}</p>
            </div>
            <div className="profile-points">
              <span className="points-num">{currentUser.points}</span>
              <span className="points-label">积分</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container section">
        <div className="tabs">
          <div
            className={`tab-item ${activeTab === "activities" ? "active" : ""}`}
            onClick={() => setActiveTab("activities")}
          >
            我的活动 (
            {participations.length +
              waitlists.filter((w) => w.status === "waiting").length}
            )
          </div>
          <div
            className={`tab-item ${activeTab === "redemptions" ? "active" : ""}`}
            onClick={() => setActiveTab("redemptions")}
          >
            兑换记录 ({redemptions.length})
          </div>
          <div
            className={`tab-item ${activeTab === "coupons" ? "active" : ""}`}
            onClick={() => setActiveTab("coupons")}
          >
            我的优惠券 ({coupons.length})
          </div>
        </div>

        {activeTab === "activities" && (
          <div className="profile-content">
            {participations.length > 0 || waitlists.length > 0 ? (
              <div className="record-list">
                {participations.map((record) => (
                  <Link
                    key={`p-${record.id}`}
                    to={`/activities/${record.activity_id}`}
                    className={`record-item ${record.status === "cancelled" ? "record-cancelled" : ""}`}
                  >
                    <div className="record-info">
                      <h4>{record.activity_title}</h4>
                      <div className="record-meta">
                        <span className={`badge badge-${record.activity_type}`}>
                          {getTypeLabel(record.activity_type)}
                        </span>
                        <span className="badge badge-enrolled">正式报名</span>
                        <span className="text-sm text-muted">
                          📍 {record.city_name}
                        </span>
                        <span className="text-sm text-muted">
                          提交时间：{record.submitted_at}
                        </span>
                      </div>
                      {record.content && (
                        <p className="record-content text-sm text-muted">
                          {record.content}
                        </p>
                      )}
                    </div>
                    <div className="record-status">
                      <span className={`badge badge-${record.status}`}>
                        {getStatusLabel(record.status)}
                      </span>
                      {record.points_awarded > 0 && (
                        <span className="points">+{record.points_awarded}</span>
                      )}
                    </div>
                  </Link>
                ))}
                {waitlists.map((wl) => (
                  <Link
                    key={`w-${wl.id}`}
                    to={`/activities/${wl.activity_id}`}
                    className={`record-item record-waitlist ${wl.status === "closed" ? "record-cancelled" : ""}`}
                  >
                    <div className="record-info">
                      <h4>{wl.activity_title}</h4>
                      <div className="record-meta">
                        <span className={`badge badge-${wl.activity_type}`}>
                          {getTypeLabel(wl.activity_type)}
                        </span>
                        <span className="badge badge-waiting">候补队列</span>
                        <span className="text-sm text-muted">
                          📍 {wl.city_name}
                        </span>
                        <span className="text-sm text-muted">
                          加入时间：{wl.created_at}
                        </span>
                      </div>
                      {wl.status === "waiting" && (
                        <p
                          className="record-content text-sm"
                          style={{ color: "#92400e" }}
                        >
                          🕐 当前候补排位：第 {wl.queue_position} 位
                        </p>
                      )}
                      {wl.status === "promoted" && (
                        <p
                          className="record-content text-sm"
                          style={{ color: "#065f46" }}
                        >
                          🎉 已通过候补自动补位获得参与名额
                        </p>
                      )}
                      {wl.status === "closed" && (
                        <p className="record-content text-sm text-muted">
                          活动收官，候补队列已关闭
                        </p>
                      )}
                    </div>
                    <div className="record-status">
                      <span className={`badge badge-waitlist-${wl.status}`}>
                        {getWaitlistStatusLabel(wl.status)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon">🎫</div>
                <p>还没有参与任何活动</p>
                <Link to="/activities" className="btn btn-primary mt-4">
                  去参加活动
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === "redemptions" && (
          <div className="profile-content">
            {redemptions.length > 0 ? (
              <div className="record-list">
                {redemptions.map((record) => (
                  <div key={record.id} className="record-item">
                    <div className="record-info">
                      <h4>{record.reward_name}</h4>
                      <div className="record-meta">
                        <span className={`badge badge-${record.reward_type}`}>
                          {record.reward_type === "coupon"
                            ? "优惠券"
                            : "文创商品"}
                        </span>
                        <span className="text-sm text-muted">
                          兑换时间：{record.redeemed_at}
                        </span>
                      </div>
                    </div>
                    <div className="record-status">
                      <span className="points">
                        -{record.points_spent} 积分
                      </span>
                      <span className="text-sm text-muted">
                        x{record.quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon">🎁</div>
                <p>还没有兑换记录</p>
                <Link to="/rewards" className="btn btn-primary mt-4">
                  去积分商城
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === "coupons" && (
          <div className="profile-content">
            <div className="coupon-stats">
              <div className="coupon-stat-item">
                <span className="stat-num coupon-pending">{pendingCount}</span>
                <span className="stat-label">待使用</span>
              </div>
              <div className="coupon-stat-item">
                <span className="stat-num coupon-used">{usedCount}</span>
                <span className="stat-label">已使用</span>
              </div>
              <div className="coupon-stat-item">
                <span className="stat-num coupon-expired">{expiredCount}</span>
                <span className="stat-label">已过期</span>
              </div>
            </div>

            {coupons.length > 0 ? (
              <div className="coupon-list">
                {coupons.map((coupon) => (
                  <div
                    key={coupon.id}
                    className={`coupon-card ${getCouponStatusClass(coupon.status)}`}
                  >
                    <div className="coupon-left">
                      <div className="coupon-amount">
                        <span className="currency">¥</span>
                        <span className="amount">
                          {coupon.reward_name.includes("50")
                            ? "50"
                            : coupon.reward_name.includes("100")
                              ? "100"
                              : "优惠"}
                        </span>
                      </div>
                      <div className="coupon-name">
                        {coupon.reward_name.includes("50")
                          ? "满200可用"
                          : coupon.reward_name.includes("100")
                            ? "满500可用"
                            : "高铁优惠券"}
                      </div>
                    </div>
                    <div className="coupon-right">
                      <div className="coupon-title">{coupon.reward_name}</div>
                      <div className="coupon-desc">
                        {coupon.reward_description}
                      </div>
                      <div className="coupon-expire">
                        有效期至：{coupon.expire_date}
                      </div>
                      <div className="coupon-status-badge">
                        <span
                          className={`badge badge-${
                            coupon.status === "pending"
                              ? "approved"
                              : coupon.status === "used"
                                ? "ended"
                                : "rejected"
                          }`}
                        >
                          {getCouponStatusLabel(coupon.status)}
                        </span>
                      </div>
                      {coupon.status === "pending" && (
                        <button
                          className="btn btn-primary btn-sm coupon-use-btn"
                          onClick={() => openCouponDetail(coupon)}
                        >
                          去使用
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon">🎟️</div>
                <p>还没有优惠券</p>
                <Link to="/rewards" className="btn btn-primary mt-4">
                  去兑换优惠券
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      {showCouponModal && selectedCoupon && (
        <div
          className="modal-overlay"
          onClick={() => setShowCouponModal(false)}
        >
          <div
            className="modal-content coupon-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">优惠券详情</h3>
              <button
                className="modal-close"
                onClick={() => setShowCouponModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div
                className={`coupon-detail-card ${getCouponStatusClass(selectedCoupon.status)}`}
              >
                <div className="coupon-detail-left">
                  <div className="coupon-amount">
                    <span className="currency">¥</span>
                    <span className="amount">
                      {selectedCoupon.reward_name.includes("50")
                        ? "50"
                        : selectedCoupon.reward_name.includes("100")
                          ? "100"
                          : "优惠"}
                    </span>
                  </div>
                  <div className="coupon-name">
                    {selectedCoupon.reward_name.includes("50")
                      ? "满200可用"
                      : selectedCoupon.reward_name.includes("100")
                        ? "满500可用"
                        : "高铁优惠券"}
                  </div>
                </div>
                <div className="coupon-detail-right">
                  <div className="coupon-title">
                    {selectedCoupon.reward_name}
                  </div>
                  <div className="coupon-desc">
                    {selectedCoupon.reward_description}
                  </div>
                  <div className="coupon-expire">
                    有效期至：{selectedCoupon.expire_date}
                  </div>
                </div>
              </div>

              <div className="coupon-code-section">
                <div className="coupon-code-label">优惠券码</div>
                <div className="coupon-code">
                  <span className="code-text">
                    {selectedCoupon.coupon_code}
                  </span>
                  {selectedCoupon.status === "pending" && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={copyCouponCode}
                    >
                      复制
                    </button>
                  )}
                </div>
              </div>

              <div className="coupon-tip">
                <h4>使用说明：</h4>
                <p>1. 前往高铁站人工/自助购票时出示此券码</p>
                <p>2. 或拨打客服热线提供券码进行核销</p>
                <p>3. 请在有效期内使用，过期作废</p>
              </div>

              {selectedCoupon.status === "used" && (
                <div className="coupon-used-info">
                  <p>使用时间：{selectedCoupon.used_at}</p>
                  {selectedCoupon.verify_note && (
                    <p>核销备注：{selectedCoupon.verify_note}</p>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowCouponModal(false)}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .profile-header {
          background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
          color: white;
          padding: 40px 0;
        }
        .profile-info {
          display: flex;
          align-items: center;
          gap: 24px;
        }
        .profile-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: white;
          border: 3px solid rgba(255,255,255,0.3);
        }
        .profile-meta h2 {
          font-size: 24px;
          margin-bottom: 4px;
        }
        .username {
          opacity: 0.8;
          font-size: 14px;
        }
        .profile-points {
          margin-left: auto;
          text-align: center;
          background: rgba(255,255,255,0.2);
          padding: 16px 32px;
          border-radius: 12px;
        }
        .points-num {
          font-size: 32px;
          font-weight: 700;
          display: block;
        }
        .points-label {
          font-size: 14px;
          opacity: 0.9;
        }
        .profile-content {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .record-list {
          display: flex;
          flex-direction: column;
        }
        .record-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0;
          border-bottom: 1px solid #f3f4f6;
        }
        .record-item:last-child {
          border-bottom: none;
        }
        .record-info {
          flex: 1;
        }
        .record-info h4 {
          font-size: 16px;
          margin-bottom: 8px;
          color: #1f2937;
        }
        .record-meta {
          display: flex;
          gap: 12px;
          align-items: center;
          margin-bottom: 8px;
        }
        .record-content {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .record-status {
          text-align: right;
          display: flex;
          flex-direction: column;
          gap: 8px;
          align-items: flex-end;
        }
        .coupon-stats {
          display: flex;
          gap: 24px;
          margin-bottom: 24px;
          padding: 20px;
          background: #f9fafb;
          border-radius: 10px;
        }
        .coupon-stat-item {
          flex: 1;
          text-align: center;
        }
        .stat-num {
          display: block;
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 4px;
        }
        .stat-label {
          font-size: 14px;
          color: #6b7280;
        }
        .coupon-pending { color: #3b82f6; }
        .coupon-used { color: #10b981; }
        .coupon-expired { color: #9ca3af; }
        .coupon-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        .coupon-card {
          display: flex;
          border-radius: 12px;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e5e7eb;
          position: relative;
        }
        .coupon-card.coupon-used,
        .coupon-card.coupon-expired {
          opacity: 0.6;
        }
        .coupon-left {
          width: 120px;
          background: linear-gradient(135deg, #3b82f6, #1e40af);
          color: white;
          padding: 20px 12px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          position: relative;
        }
        .coupon-card.coupon-used .coupon-left,
        .coupon-card.coupon-expired .coupon-left {
          background: linear-gradient(135deg, #9ca3af, #6b7280);
        }
        .coupon-amount {
          display: flex;
          align-items: baseline;
        }
        .coupon-amount .currency {
          font-size: 16px;
          font-weight: 600;
        }
        .coupon-amount .amount {
          font-size: 36px;
          font-weight: 700;
          line-height: 1;
        }
        .coupon-name {
          font-size: 12px;
          opacity: 0.9;
          margin-top: 6px;
        }
        .coupon-right {
          flex: 1;
          padding: 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .coupon-title {
          font-weight: 600;
          font-size: 15px;
          color: #1f2937;
          margin-bottom: 4px;
        }
        .coupon-desc {
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 8px;
        }
        .coupon-expire {
          font-size: 12px;
          color: #9ca3af;
          margin-bottom: 8px;
        }
        .coupon-status-badge {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .coupon-use-btn {
          margin-top: 8px;
        }
        .coupon-detail-card {
          display: flex;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 20px;
        }
        .coupon-detail-left {
          width: 140px;
          background: linear-gradient(135deg, #3b82f6, #1e40af);
          color: white;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
        }
        .coupon-detail-card.coupon-used .coupon-detail-left,
        .coupon-detail-card.coupon-expired .coupon-detail-left {
          background: linear-gradient(135deg, #9ca3af, #6b7280);
        }
        .coupon-detail-right {
          flex: 1;
          padding: 20px;
          background: #f9fafb;
        }
        .coupon-code-section {
          background: #fef3c7;
          border-radius: 10px;
          padding: 16px;
          margin-bottom: 16px;
        }
        .coupon-code-label {
          font-size: 13px;
          color: #92400e;
          margin-bottom: 8px;
        }
        .coupon-code {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .code-text {
          font-size: 24px;
          font-weight: 700;
          color: #92400e;
          letter-spacing: 2px;
          font-family: monospace;
        }
        .coupon-tip {
          background: #f0f9ff;
          border-radius: 8px;
          padding: 12px 16px;
        }
        .coupon-tip h4 {
          font-size: 14px;
          margin-bottom: 8px;
          color: #0369a1;
        }
        .coupon-tip p {
          font-size: 13px;
          color: #0c4a6e;
          margin-bottom: 4px;
        }
        .coupon-used-info {
          margin-top: 16px;
          padding: 12px;
          background: #ecfdf5;
          border-radius: 8px;
        }
        .coupon-used-info p {
          font-size: 13px;
          color: #065f46;
          margin-bottom: 4px;
        }
        .badge-enrolled {
          background: #dbeafe;
          color: #1e40af;
        }
        .badge-waiting {
          background: #fef3c7;
          color: #92400e;
        }
        .badge-waitlist-waiting {
          background: #fef3c7;
          color: #92400e;
        }
        .badge-waitlist-promoted {
          background: #d1fae5;
          color: #065f46;
        }
        .badge-waitlist-closed {
          background: #e5e7eb;
          color: #6b7280;
        }
        .record-cancelled {
          opacity: 0.6;
        }
        .record-waitlist {
          border-left: 4px solid #f59e0b;
          padding-left: 12px;
        }
        @media (max-width: 768px) {
          .profile-info {
            flex-wrap: wrap;
          }
          .profile-points {
            margin-left: 0;
            width: 100%;
          }
          .coupon-list {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default Profile;
