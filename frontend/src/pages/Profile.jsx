import React, { useState, useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { participationsAPI, redemptionsAPI, checkinsAPI } from "../api";

function Profile({ currentUser }) {
  const [activeTab, setActiveTab] = useState("activities");
  const [participations, setParticipations] = useState([]);
  const [redemptions, setRedemptions] = useState([]);

  useEffect(() => {
    if (currentUser) {
      loadParticipations();
      loadRedemptions();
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

  const loadRedemptions = async () => {
    try {
      const res = await redemptionsAPI.getAll({ userId: currentUser.id });
      setRedemptions(res.data);
    } catch (err) {
      console.error("加载兑换记录失败", err);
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
    };
    return statuses[status] || status;
  };

  if (!currentUser) {
    return <Navigate to="/" />;
  }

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
            我的活动 ({participations.length})
          </div>
          <div
            className={`tab-item ${activeTab === "redemptions" ? "active" : ""}`}
            onClick={() => setActiveTab("redemptions")}
          >
            兑换记录 ({redemptions.length})
          </div>
        </div>

        {activeTab === "activities" && (
          <div className="profile-content">
            {participations.length > 0 ? (
              <div className="record-list">
                {participations.map((record) => (
                  <Link
                    key={record.id}
                    to={`/activities/${record.activity_id}`}
                    className="record-item"
                  >
                    <div className="record-info">
                      <h4>{record.activity_title}</h4>
                      <div className="record-meta">
                        <span className={`badge badge-${record.activity_type}`}>
                          {getTypeLabel(record.activity_type)}
                        </span>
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
      </div>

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
        @media (max-width: 768px) {
          .profile-info {
            flex-wrap: wrap;
          }
          .profile-points {
            margin-left: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

export default Profile;
