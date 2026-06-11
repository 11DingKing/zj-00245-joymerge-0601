import React, { useState, useEffect } from "react";
import { rewardsAPI, redemptionsAPI, usersAPI } from "../api";

function Rewards({ currentUser, onUserUpdate }) {
  const [rewards, setRewards] = useState([]);
  const [activeType, setActiveType] = useState("all");
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);

  useEffect(() => {
    loadRewards();
  }, [activeType]);

  const loadRewards = async () => {
    try {
      const params = { status: "active" };
      if (activeType !== "all") params.type = activeType;
      const res = await rewardsAPI.getAll(params);
      setRewards(res.data);
    } catch (err) {
      console.error("加载奖励失败", err);
    }
  };

  const handleRedeem = async () => {
    if (!currentUser) {
      alert("请先登录");
      return;
    }
    if (currentUser.points < selectedReward.points_cost) {
      alert("积分不足");
      return;
    }
    try {
      await redemptionsAPI.create({
        user_id: currentUser.id,
        reward_id: selectedReward.id,
        quantity: 1,
      });
      alert("兑换成功！");
      setShowRedeemModal(false);

      const userRes = await usersAPI.getById(currentUser.id);
      onUserUpdate(userRes.data);
      localStorage.setItem("tielv_user", JSON.stringify(userRes.data));

      loadRewards();
    } catch (err) {
      alert(err.response?.data?.error || "兑换失败");
    }
  };

  const openRedeemModal = (reward) => {
    if (!currentUser) {
      alert("请先登录");
      return;
    }
    setSelectedReward(reward);
    setShowRedeemModal(true);
  };

  const typeOptions = [
    { value: "all", label: "全部" },
    { value: "coupon", label: "优惠券" },
    { value: "merchandise", label: "文创商品" },
  ];

  const getTypeLabel = (type) => {
    const types = { coupon: "优惠券", merchandise: "文创" };
    return types[type] || type;
  };

  const stockPercent = (reward) => {
    return Math.round(
      (reward.remaining_quantity / reward.total_quantity) * 100,
    );
  };

  return (
    <div className="rewards-page">
      <div className="page-header">
        <div className="container">
          <h1>积分商城</h1>
          <p>用积分兑换精选好礼，车票优惠券、文创周边等你来拿</p>
        </div>
      </div>

      <div className="container section">
        {currentUser && (
          <div className="points-banner">
            <div className="points-info">
              <span className="points-label">我的积分</span>
              <span className="points-value">{currentUser.points}</span>
            </div>
            <p>参与活动获取更多积分 →</p>
          </div>
        )}

        <div className="tabs">
          {typeOptions.map((opt) => (
            <div
              key={opt.value}
              className={`tab-item ${activeType === opt.value ? "active" : ""}`}
              onClick={() => setActiveType(opt.value)}
            >
              {opt.label}
            </div>
          ))}
        </div>

        {rewards.length > 0 ? (
          <div className="grid grid-4">
            {rewards.map((reward) => (
              <div key={reward.id} className="card reward-card">
                <div className="reward-image">
                  <img src={reward.image_url} alt={reward.name} />
                  <span className={`badge badge-${reward.type}`}>
                    {getTypeLabel(reward.type)}
                  </span>
                </div>
                <div className="card-body">
                  <h3 className="card-title">{reward.name}</h3>
                  <p className="card-desc">{reward.description}</p>
                  <div className="reward-stock">
                    <div
                      className="flex-between"
                      style={{ marginBottom: "6px" }}
                    >
                      <span className="text-sm text-muted">库存</span>
                      <span className="text-sm">
                        {reward.remaining_quantity}/{reward.total_quantity}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${stockPercent(reward)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex-between mt-4">
                    <span className="points text-lg font-bold">
                      🎫 {reward.points_cost}
                    </span>
                    <button
                      className={`btn ${reward.remaining_quantity > 0 ? "btn-primary" : "btn-secondary"} btn-sm`}
                      onClick={() => openRedeemModal(reward)}
                      disabled={reward.remaining_quantity <= 0}
                    >
                      {reward.remaining_quantity > 0 ? "立即兑换" : "已抢完"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">
            <div className="empty-icon">🎁</div>
            <p>暂无商品</p>
          </div>
        )}
      </div>

      {showRedeemModal && selectedReward && (
        <div
          className="modal-overlay"
          onClick={() => setShowRedeemModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">确认兑换</h3>
              <button
                className="modal-close"
                onClick={() => setShowRedeemModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="redeem-confirm">
                <img src={selectedReward.image_url} alt="" />
                <div>
                  <h4>{selectedReward.name}</h4>
                  <p className="text-muted">{selectedReward.description}</p>
                </div>
              </div>
              <div className="redeem-points">
                <span>消耗积分</span>
                <span className="points text-lg font-bold">
                  {selectedReward.points_cost} 积分
                </span>
              </div>
              <div className="redeem-points">
                <span>当前积分</span>
                <span>{currentUser?.points || 0} 积分</span>
              </div>
              <div className="redeem-points">
                <span>兑换后剩余</span>
                <span
                  className={
                    currentUser?.points >= selectedReward.points_cost
                      ? "text-success"
                      : "text-danger"
                  }
                >
                  {(currentUser?.points || 0) - selectedReward.points_cost} 积分
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowRedeemModal(false)}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleRedeem}
                disabled={currentUser?.points < selectedReward.points_cost}
              >
                确认兑换
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .points-banner {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
          padding: 32px;
          border-radius: 12px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .points-info {
          display: flex;
          flex-direction: column;
        }
        .points-label {
          font-size: 14px;
          opacity: 0.9;
          margin-bottom: 4px;
        }
        .points-value {
          font-size: 36px;
          font-weight: 700;
        }
        .reward-image {
          position: relative;
          height: 180px;
          overflow: hidden;
        }
        .reward-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .reward-image .badge {
          position: absolute;
          top: 12px;
          left: 12px;
        }
        .reward-stock {
          margin-top: 12px;
        }
        .redeem-confirm {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
        }
        .redeem-confirm img {
          width: 80px;
          height: 80px;
          border-radius: 8px;
          object-fit: cover;
        }
        .redeem-confirm h4 {
          margin-bottom: 6px;
        }
        .redeem-points {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-top: 1px solid #f3f4f6;
        }
        .redeem-points:first-of-type {
          border-top: none;
        }
        .text-success { color: #10b981; }
        .text-danger { color: #ef4444; }
      `}</style>
    </div>
  );
}

export default Rewards;
