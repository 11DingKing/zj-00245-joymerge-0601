import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { activitiesAPI, participationsAPI, checkinsAPI } from "../api";

function ActivityDetail({ currentUser, onUserUpdate }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [participation, setParticipation] = useState(null);
  const [userCheckins, setUserCheckins] = useState([]);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitContent, setSubmitContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivity();
  }, [id]);

  useEffect(() => {
    if (currentUser && activity) {
      loadParticipation();
    }
  }, [currentUser, activity]);

  const loadActivity = async () => {
    try {
      const res = await activitiesAPI.getById(id);
      setActivity(res.data);
    } catch (err) {
      console.error("加载活动失败", err);
    } finally {
      setLoading(false);
    }
  };

  const loadParticipation = async () => {
    try {
      const res = await participationsAPI.getAll({
        userId: currentUser.id,
        activityId: id,
      });
      if (res.data.length > 0) {
        setParticipation(res.data[0]);
        const checkinRes = await checkinsAPI.getByUser(currentUser.id, id);
        setUserCheckins(checkinRes.data);
      }
    } catch (err) {
      console.error("加载参与记录失败", err);
    }
  };

  const handleParticipate = async () => {
    if (!currentUser) {
      alert("请先登录");
      return;
    }
    if (activity.status === "ended") {
      alert("活动已收官，无法参与");
      return;
    }
    try {
      const res = await participationsAPI.create({
        user_id: currentUser.id,
        activity_id: id,
        content: "",
        images: "",
      });
      alert("报名成功！");
      loadParticipation();
    } catch (err) {
      alert(err.response?.data?.error || "报名失败");
    }
  };

  const handleCheckin = async (checkpointId) => {
    if (!currentUser) {
      alert("请先登录");
      return;
    }
    if (activity.status === "ended") {
      alert("活动已收官，无法打卡");
      return;
    }
    try {
      await checkinsAPI.create({
        user_id: currentUser.id,
        checkpoint_id: checkpointId,
        participation_id: participation.id,
      });
      alert("打卡成功！");
      loadParticipation();
    } catch (err) {
      alert(err.response?.data?.error || "打卡失败");
    }
  };

  const handleSubmit = async () => {
    if (activity.status === "ended") {
      alert("活动已收官，无法提交作品");
      setShowSubmitModal(false);
      return;
    }
    if (!submitContent.trim()) {
      alert("请输入内容");
      return;
    }
    try {
      await participationsAPI.submit(participation.id, {
        content: submitContent,
        images: "",
      });
      alert("提交成功，等待审核！");
      setShowSubmitModal(false);
      loadParticipation();
    } catch (err) {
      alert(err.response?.data?.error || "提交失败");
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
    const statuses = { warmup: "预热中", ongoing: "进行中", ended: "已收官" };
    return statuses[status] || status;
  };

  const getParticipationStatusLabel = (status) => {
    const statuses = {
      pending: "待审核",
      approved: "已通过",
      rejected: "已拒绝",
    };
    return statuses[status] || status;
  };

  const isChecked = (checkpointId) => {
    return userCheckins.some((c) => c.checkpoint_id === checkpointId);
  };

  if (loading) {
    return <div className="container section text-center">加载中...</div>;
  }

  if (!activity) {
    return <div className="container section text-center">活动不存在</div>;
  }

  return (
    <div className="activity-detail">
      <div className="activity-hero">
        <div className="container">
          <div className="hero-content">
            <div className="badges">
              <span className={`badge badge-${activity.status}`}>
                {getStatusLabel(activity.status)}
              </span>
              <span className={`badge badge-${activity.type}`}>
                {getTypeLabel(activity.type)}
              </span>
            </div>
            <h1>{activity.title}</h1>
            <p className="location">📍 {activity.city_name}</p>
            <div className="hero-info">
              <span>🏆 最高 {activity.reward_points} 积分</span>
              <span>
                📅 {activity.start_date} 至 {activity.end_date}
              </span>
            </div>
          </div>
        </div>
        <div
          className="hero-bg"
          style={{ backgroundImage: `url(${activity.cover_image})` }}
        ></div>
      </div>

      <div className="container section">
        <div className="detail-grid">
          <div className="detail-main">
            <div className="detail-card">
              <h2>活动介绍</h2>
              <p>{activity.description}</p>
            </div>

            <div className="detail-card">
              <h2>参与方式</h2>
              <div style={{ whiteSpace: "pre-line" }}>
                {activity.participation_method}
              </div>
            </div>

            <div className="detail-card">
              <h2>奖励说明</h2>
              <p>{activity.reward_description}</p>
            </div>

            {activity.type === "checkin" &&
              activity.checkpoints &&
              activity.checkpoints.length > 0 && (
                <div className="detail-card">
                  <h2>打卡站点</h2>
                  <div className="checkpoint-list">
                    {activity.checkpoints.map((cp, idx) => (
                      <div
                        key={cp.id}
                        className={`checkpoint-item ${isChecked(cp.id) ? "checked" : ""}`}
                      >
                        <div className="checkpoint-num">{idx + 1}</div>
                        <div className="checkpoint-info">
                          <h4>{cp.name}</h4>
                          <p className="text-sm text-muted">
                            {cp.description || "打卡站点"}
                          </p>
                        </div>
                        {participation && activity.status !== "ended" && (
                          <button
                            className={`btn ${isChecked(cp.id) ? "btn-success" : "btn-primary"} btn-sm`}
                            onClick={() => handleCheckin(cp.id)}
                            disabled={isChecked(cp.id)}
                          >
                            {isChecked(cp.id) ? "已打卡" : "打卡"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>

          <div className="detail-side">
            <div className="side-card">
              <h3>我的参与</h3>
              {participation ? (
                <div className="my-participation">
                  <div
                    className="flex-between"
                    style={{ marginBottom: "16px" }}
                  >
                    <span>参与状态</span>
                    <span className={`badge badge-${participation.status}`}>
                      {getParticipationStatusLabel(participation.status)}
                    </span>
                  </div>
                  {participation.points_awarded > 0 && (
                    <div
                      className="flex-between"
                      style={{ marginBottom: "16px" }}
                    >
                      <span>获得积分</span>
                      <span className="points font-bold">
                        +{participation.points_awarded}
                      </span>
                    </div>
                  )}
                  {participation.review_note && (
                    <div style={{ marginBottom: "16px" }}>
                      <p className="text-sm text-muted">审核备注：</p>
                      <p className="text-sm">{participation.review_note}</p>
                    </div>
                  )}
                  {activity.type !== "checkin" &&
                    participation.status === "pending" &&
                    activity.status !== "ended" && (
                      <button
                        className="btn btn-primary"
                        style={{ width: "100%" }}
                        onClick={() => setShowSubmitModal(true)}
                      >
                        提交作品
                      </button>
                    )}
                  {activity.type !== "checkin" &&
                    participation.status === "rejected" &&
                    activity.status !== "ended" && (
                      <button
                        className="btn btn-primary"
                        style={{ width: "100%" }}
                        onClick={() => setShowSubmitModal(true)}
                      >
                        重新提交
                      </button>
                    )}
                </div>
              ) : (
                <div className="text-center" style={{ padding: "20px 0" }}>
                  <p className="text-muted" style={{ marginBottom: "16px" }}>
                    您还未参与此活动
                  </p>
                  <button
                    className="btn btn-primary"
                    style={{ width: "100%" }}
                    onClick={handleParticipate}
                    disabled={activity.status === "ended"}
                  >
                    {activity.status === "ended" ? "活动已收官" : "立即报名"}
                  </button>
                </div>
              )}
            </div>

            <div className="side-card">
              <h3>活动信息</h3>
              <div className="info-list">
                <div className="info-item">
                  <span className="info-label">活动类型</span>
                  <span>{getTypeLabel(activity.type)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">活动状态</span>
                  <span className={`badge badge-${activity.status}`}>
                    {getStatusLabel(activity.status)}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">所在城市</span>
                  <span>{activity.city_name}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">奖励积分</span>
                  <span className="points">{activity.reward_points} 积分</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSubmitModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowSubmitModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {activity.type === "strategy"
                  ? "提交攻略作品"
                  : activity.type === "story"
                    ? "提交旅居故事"
                    : "提交内容"}
              </h3>
              <button
                className="modal-close"
                onClick={() => setShowSubmitModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>内容</label>
                <textarea
                  className="form-control"
                  rows="8"
                  placeholder="请输入您的作品内容..."
                  value={submitContent}
                  onChange={(e) => setSubmitContent(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowSubmitModal(false)}
              >
                取消
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                提交
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .activity-hero {
          position: relative;
          color: white;
          padding: 60px 0;
        }
        .hero-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-size: cover;
          background-position: center;
          z-index: -1;
        }
        .hero-bg::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(30, 64, 175, 0.85), rgba(59, 130, 246, 0.7));
        }
        .hero-content .badges {
          margin-bottom: 20px;
          display: flex;
          gap: 10px;
        }
        .hero-content h1 {
          font-size: 36px;
          font-weight: 700;
          margin-bottom: 12px;
        }
        .location {
          font-size: 16px;
          margin-bottom: 20px;
          opacity: 0.9;
        }
        .hero-info {
          display: flex;
          gap: 24px;
          font-size: 14px;
        }
        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 24px;
        }
        .detail-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 20px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .detail-card h2 {
          font-size: 20px;
          margin-bottom: 16px;
          color: #1f2937;
          padding-bottom: 12px;
          border-bottom: 2px solid #f3f4f6;
        }
        .side-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .side-card h3 {
          font-size: 16px;
          margin-bottom: 16px;
          color: #1f2937;
        }
        .info-list .info-item {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #f3f4f6;
        }
        .info-list .info-item:last-child {
          border-bottom: none;
        }
        .info-label {
          color: #6b7280;
          font-size: 14px;
        }
        .checkpoint-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .checkpoint-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: #f9fafb;
          border-radius: 10px;
          border: 2px solid transparent;
          transition: all 0.3s;
        }
        .checkpoint-item.checked {
          background: #f0fdf4;
          border-color: #22c55e;
        }
        .checkpoint-num {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          color: #6b7280;
          flex-shrink: 0;
        }
        .checkpoint-item.checked .checkpoint-num {
          background: #22c55e;
          color: white;
        }
        .checkpoint-info {
          flex: 1;
        }
        .checkpoint-info h4 {
          font-size: 15px;
          margin-bottom: 4px;
        }
        @media (max-width: 768px) {
          .detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default ActivityDetail;
