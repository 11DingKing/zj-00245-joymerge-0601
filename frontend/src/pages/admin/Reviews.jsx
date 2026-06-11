import React, { useState, useEffect } from "react";
import { participationsAPI } from "../../api";

function Reviews() {
  const [participations, setParticipations] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    status: "approved",
    points_awarded: 0,
    review_note: "",
  });

  useEffect(() => {
    loadParticipations();
  }, [activeTab]);

  const loadParticipations = async () => {
    try {
      const params = {};
      if (activeTab !== "all") params.status = activeTab;
      const res = await participationsAPI.getAll(params);
      setParticipations(res.data);
    } catch (err) {
      console.error("加载数据失败", err);
    }
  };

  const openReviewModal = (record) => {
    setSelectedRecord(record);
    setReviewForm({
      status: "approved",
      points_awarded:
        record.activity_type === "checkin"
          ? 500
          : record.activity_type === "strategy"
            ? 300
            : 200,
      review_note: "",
    });
    setShowModal(true);
  };

  const handleReview = async () => {
    if (isReviewing) return;
    setIsReviewing(true);
    try {
      await participationsAPI.review(selectedRecord.id, reviewForm);
      alert("审核成功");
      setShowModal(false);
      loadParticipations();
    } catch (err) {
      alert(err.response?.data?.error || "审核失败");
    } finally {
      setIsReviewing(false);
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

  const tabs = [
    { value: "pending", label: "待审核" },
    { value: "approved", label: "已通过" },
    { value: "rejected", label: "已拒绝" },
    { value: "all", label: "全部" },
  ];

  return (
    <div className="admin-reviews">
      <h2 className="page-title">审核管理</h2>

      <div className="tabs">
        {tabs.map((tab) => (
          <div
            key={tab.value}
            className={`tab-item ${activeTab === tab.value ? "active" : ""}`}
            onClick={() => setActiveTab(tab.value)}
          >
            {tab.label}
          </div>
        ))}
      </div>

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>用户</th>
              <th>活动</th>
              <th>类型</th>
              <th>城市</th>
              <th>提交内容</th>
              <th>提交时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {participations.map((record) => (
              <tr key={record.id}>
                <td>
                  <div className="user-cell">
                    <img src={record.user_avatar} alt="" />
                    <span>{record.user_nickname}</span>
                  </div>
                </td>
                <td>{record.activity_title}</td>
                <td>
                  <span className={`badge badge-${record.activity_type}`}>
                    {getTypeLabel(record.activity_type)}
                  </span>
                </td>
                <td>{record.city_name || "-"}</td>
                <td className="content-cell">
                  <span className="content-preview">
                    {record.content || "（无内容）"}
                  </span>
                </td>
                <td className="text-sm text-muted">{record.submitted_at}</td>
                <td>
                  <span className={`badge badge-${record.status}`}>
                    {getStatusLabel(record.status)}
                  </span>
                </td>
                <td>
                  {record.status === "pending" && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => openReviewModal(record)}
                    >
                      审核
                    </button>
                  )}
                  {record.status !== "pending" && (
                    <span className="text-sm text-muted">
                      {record.points_awarded > 0 &&
                        `+${record.points_awarded}分`}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && selectedRecord && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">审核参与记录</h3>
              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="review-info">
                <div className="info-row">
                  <span className="info-label">用户：</span>
                  <span>{selectedRecord.user_nickname}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">活动：</span>
                  <span>{selectedRecord.activity_title}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">类型：</span>
                  <span
                    className={`badge badge-${selectedRecord.activity_type}`}
                  >
                    {getTypeLabel(selectedRecord.activity_type)}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">提交内容：</span>
                </div>
                <div className="content-box">
                  {selectedRecord.content || "无内容"}
                </div>
              </div>

              <div className="form-group">
                <label>审核结果</label>
                <select
                  className="form-control"
                  value={reviewForm.status}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, status: e.target.value })
                  }
                >
                  <option value="approved">通过</option>
                  <option value="rejected">拒绝</option>
                </select>
              </div>

              {reviewForm.status === "approved" && (
                <div className="form-group">
                  <label>发放积分</label>
                  <input
                    type="number"
                    className="form-control"
                    value={reviewForm.points_awarded}
                    onChange={(e) =>
                      setReviewForm({
                        ...reviewForm,
                        points_awarded: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              )}

              <div className="form-group">
                <label>审核备注</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={reviewForm.review_note}
                  onChange={(e) =>
                    setReviewForm({
                      ...reviewForm,
                      review_note: e.target.value,
                    })
                  }
                  placeholder="可选，填写审核意见"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
                disabled={isReviewing}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleReview}
                disabled={isReviewing}
              >
                {isReviewing ? "审核中..." : "确认审核"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .page-title {
          font-size: 24px;
          color: #1f2937;
          margin-bottom: 20px;
        }
        .data-table {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          overflow: hidden;
        }
        .user-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .user-cell img {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #e5e7eb;
        }
        .content-cell {
          max-width: 200px;
        }
        .content-preview {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          font-size: 13px;
          color: #6b7280;
        }
        .review-info {
          background: #f9fafb;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
        .info-row {
          display: flex;
          margin-bottom: 10px;
          align-items: center;
        }
        .info-row:last-child {
          margin-bottom: 0;
        }
        .info-label {
          color: #6b7280;
          width: 80px;
          flex-shrink: 0;
        }
        .content-box {
          background: white;
          padding: 12px;
          border-radius: 6px;
          margin-top: 8px;
          font-size: 14px;
          line-height: 1.6;
          max-height: 150px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
}

export default Reviews;
