import React, { useState, useEffect } from "react";
import { rewardsAPI, redemptionsAPI } from "../../api";

function Rewards() {
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [activeTab, setActiveTab] = useState("rewards");
  const [showModal, setShowModal] = useState(false);
  const [editingReward, setEditingReward] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "coupon",
    description: "",
    image_url: "",
    points_cost: 100,
    total_quantity: 100,
    remaining_quantity: 100,
    status: "active",
    valid_days: 30,
  });

  useEffect(() => {
    if (activeTab === "rewards") {
      loadRewards();
    } else {
      loadRedemptions();
    }
  }, [activeTab]);

  const loadRewards = async () => {
    try {
      const res = await rewardsAPI.getAll();
      setRewards(res.data);
    } catch (err) {
      console.error("加载奖励失败", err);
    }
  };

  const loadRedemptions = async () => {
    try {
      const res = await redemptionsAPI.getAll();
      setRedemptions(res.data);
    } catch (err) {
      console.error("加载兑换记录失败", err);
    }
  };

  const openCreateModal = () => {
    setEditingReward(null);
    setFormData({
      name: "",
      type: "coupon",
      description: "",
      image_url:
        "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=400",
      points_cost: 100,
      total_quantity: 100,
      remaining_quantity: 100,
      status: "active",
      valid_days: 30,
    });
    setShowModal(true);
  };

  const openEditModal = (reward) => {
    setEditingReward(reward);
    setFormData({
      name: reward.name,
      type: reward.type,
      description: reward.description,
      image_url: reward.image_url,
      points_cost: reward.points_cost,
      total_quantity: reward.total_quantity,
      remaining_quantity: reward.remaining_quantity,
      status: reward.status,
      valid_days: reward.valid_days || 30,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReward) {
        await rewardsAPI.update(editingReward.id, formData);
        alert("更新成功");
      } else {
        await rewardsAPI.create(formData);
        alert("创建成功");
      }
      setShowModal(false);
      loadRewards();
    } catch (err) {
      alert("操作失败");
    }
  };

  const getTypeLabel = (type) => {
    const types = { coupon: "优惠券", merchandise: "文创商品" };
    return types[type] || type;
  };

  const getStatusLabel = (status) => {
    const statuses = { active: "上架中", inactive: "已下架" };
    return statuses[status] || status;
  };

  const stockPercent = (reward) => {
    return Math.round(
      (reward.remaining_quantity / reward.total_quantity) * 100,
    );
  };

  return (
    <div className="admin-rewards">
      <div className="page-header-row">
        <h2 className="page-title">奖励管理</h2>
        {activeTab === "rewards" && (
          <button className="btn btn-primary" onClick={openCreateModal}>
            + 新建奖励
          </button>
        )}
      </div>

      <div className="tabs">
        <div
          className={`tab-item ${activeTab === "rewards" ? "active" : ""}`}
          onClick={() => setActiveTab("rewards")}
        >
          奖励商品
        </div>
        <div
          className={`tab-item ${activeTab === "redemptions" ? "active" : ""}`}
          onClick={() => setActiveTab("redemptions")}
        >
          兑换记录
        </div>
      </div>

      {activeTab === "rewards" && (
        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>商品</th>
                <th>类型</th>
                <th>积分</th>
                <th>有效期</th>
                <th>库存</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rewards.map((reward) => (
                <tr key={reward.id}>
                  <td>
                    <div className="reward-cell">
                      <img src={reward.image_url} alt="" />
                      <div>
                        <p className="reward-name">{reward.name}</p>
                        <p className="reward-desc">{reward.description}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${reward.type}`}>
                      {getTypeLabel(reward.type)}
                    </span>
                  </td>
                  <td className="points font-bold">{reward.points_cost}</td>
                  <td>
                    {reward.type === "coupon"
                      ? `${reward.valid_days || 30} 天`
                      : "-"}
                  </td>
                  <td>
                    <div className="stock-info">
                      <span>
                        {reward.remaining_quantity}/{reward.total_quantity}
                      </span>
                      <div
                        className="progress-bar"
                        style={{ width: "80px", marginTop: "4px" }}
                      >
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${stockPercent(reward)}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge badge-${reward.status === "active" ? "approved" : "ended"}`}
                    >
                      {getStatusLabel(reward.status)}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEditModal(reward)}
                    >
                      编辑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "redemptions" && (
        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>用户</th>
                <th>兑换商品</th>
                <th>类型</th>
                <th>数量</th>
                <th>消耗积分</th>
                <th>兑换时间</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.map((record) => (
                <tr key={record.id}>
                  <td>{record.user_nickname || "用户" + record.user_id}</td>
                  <td>{record.reward_name}</td>
                  <td>
                    <span className={`badge badge-${record.reward_type}`}>
                      {getTypeLabel(record.reward_type)}
                    </span>
                  </td>
                  <td>x{record.quantity}</td>
                  <td className="points">-{record.points_spent}</td>
                  <td className="text-sm text-muted">{record.redeemed_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingReward ? "编辑奖励" : "新建奖励"}
              </h3>
              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>商品名称</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>商品类型</label>
                    <select
                      className="form-control"
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                    >
                      <option value="coupon">优惠券</option>
                      <option value="merchandise">文创商品</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>状态</label>
                    <select
                      className="form-control"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                    >
                      <option value="active">上架</option>
                      <option value="inactive">下架</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>所需积分</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.points_cost}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          points_cost: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>总库存</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.total_quantity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          total_quantity: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>剩余库存</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.remaining_quantity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          remaining_quantity: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                {formData.type === "coupon" && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>有效期（天）</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.valid_days}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            valid_days: parseInt(e.target.value) || 30,
                          })
                        }
                        min="1"
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label>商品图片URL</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.image_url}
                    onChange={(e) =>
                      setFormData({ ...formData, image_url: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>商品描述</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .page-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .page-title {
          font-size: 24px;
          color: #1f2937;
          margin: 0;
        }
        .data-table {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          overflow: hidden;
        }
        .reward-cell {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .reward-cell img {
          width: 50px;
          height: 50px;
          border-radius: 6px;
          object-fit: cover;
        }
        .reward-name {
          font-weight: 500;
          margin-bottom: 2px;
        }
        .reward-desc {
          font-size: 12px;
          color: #9ca3af;
        }
        .stock-info {
          display: flex;
          flex-direction: column;
        }
        .stock-info span {
          font-size: 13px;
        }
        .form-row {
          display: flex;
          gap: 16px;
        }
        .form-row .form-group {
          flex: 1;
        }
      `}</style>
    </div>
  );
}

export default Rewards;
