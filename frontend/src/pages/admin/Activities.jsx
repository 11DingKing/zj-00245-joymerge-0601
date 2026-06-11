import React, { useState, useEffect } from "react";
import { activitiesAPI, citiesAPI, statsAPI } from "../../api";

function Activities() {
  const [activities, setActivities] = useState([]);
  const [activityStats, setActivityStats] = useState([]);
  const [cities, setCities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    type: "checkin",
    description: "",
    city_id: "",
    cover_image: "",
    status: "warmup",
    start_date: "",
    end_date: "",
    reward_points: 0,
    participation_method: "",
    reward_description: "",
    checkpoints: [],
    max_participants: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [actRes, cityRes, statsRes] = await Promise.all([
        activitiesAPI.getAll(),
        citiesAPI.getAll(),
        statsAPI.getByActivity(),
      ]);
      setActivities(actRes.data);
      setCities(cityRes.data);
      setActivityStats(statsRes.data);
    } catch (err) {
      console.error("加载数据失败", err);
    }
  };

  const getStatById = (id) => activityStats.find((s) => s.id === id) || {};

  const openCreateModal = () => {
    setEditingActivity(null);
    setFormData({
      title: "",
      type: "checkin",
      description: "",
      city_id: cities[0]?.id || "",
      cover_image:
        "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800",
      status: "warmup",
      start_date: "",
      end_date: "",
      reward_points: 100,
      participation_method: "",
      reward_description: "",
      checkpoints: [],
      max_participants: 0,
    });
    setShowModal(true);
  };

  const openEditModal = async (activity) => {
    setEditingActivity(activity);
    const detailRes = await activitiesAPI.getById(activity.id);
    const detail = detailRes.data;
    setFormData({
      title: detail.title,
      type: detail.type,
      description: detail.description,
      city_id: detail.city_id,
      cover_image: detail.cover_image,
      status: detail.status,
      start_date: detail.start_date,
      end_date: detail.end_date,
      reward_points: detail.reward_points,
      participation_method: detail.participation_method,
      reward_description: detail.reward_description,
      checkpoints: detail.checkpoints || [],
      max_participants: detail.max_participants || 0,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingActivity) {
        await activitiesAPI.update(editingActivity.id, formData);
        alert("更新成功");
      } else {
        await activitiesAPI.create(formData);
        alert("创建成功");
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      alert("操作失败");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定要删除这个活动吗？")) return;
    try {
      await activitiesAPI.delete(id);
      loadData();
    } catch (err) {
      alert("删除失败");
    }
  };

  const addCheckpoint = () => {
    setFormData({
      ...formData,
      checkpoints: [...formData.checkpoints, { name: "", description: "" }],
    });
  };

  const updateCheckpoint = (index, field, value) => {
    const newCheckpoints = [...formData.checkpoints];
    newCheckpoints[index][field] = value;
    setFormData({ ...formData, checkpoints: newCheckpoints });
  };

  const removeCheckpoint = (index) => {
    const newCheckpoints = formData.checkpoints.filter((_, i) => i !== index);
    setFormData({ ...formData, checkpoints: newCheckpoints });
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

  return (
    <div className="admin-activities">
      <div className="page-header-row">
        <h2 className="page-title">活动管理</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + 新建活动
        </button>
      </div>

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>活动名称</th>
              <th>类型</th>
              <th>城市</th>
              <th>状态</th>
              <th>奖励积分</th>
              <th>名额 / 报名</th>
              <th>候补 / 补位</th>
              <th>活动时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => {
              const stat = getStatById(activity.id);
              const max = stat.max_participants || activity.max_participants;
              const enrolled = stat.participation_count || 0;
              return (
                <tr key={activity.id}>
                  <td>
                    <div className="activity-cell">
                      <img src={activity.cover_image} alt="" />
                      <span>{activity.title}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${activity.type}`}>
                      {getTypeLabel(activity.type)}
                    </span>
                  </td>
                  <td>{activity.city_name || "-"}</td>
                  <td>
                    <span className={`badge badge-${activity.status}`}>
                      {getStatusLabel(activity.status)}
                    </span>
                  </td>
                  <td className="points">{activity.reward_points}</td>
                  <td>
                    <div className="cell-slot">
                      <div className="slot-main">
                        <span
                          className={
                            max > 0
                              ? enrolled >= max
                                ? "text-danger font-bold"
                                : "text-success font-bold"
                              : ""
                          }
                        >
                          {enrolled}
                        </span>
                        <span className="text-muted">
                          / {max > 0 ? max : "不限"}
                        </span>
                      </div>
                      {max > 0 && (
                        <div className="progress-bar-mini">
                          <div
                            className="progress-fill-mini"
                            style={{
                              width: `${Math.min(100, (enrolled / max) * 100)}%`,
                              background:
                                enrolled >= max ? "#ef4444" : "#3b82f6",
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="cell-waitlist">
                      {stat.waitlist_count > 0 && (
                        <span
                          className="wait"
                          style={{ color: "#f59e0b", fontWeight: 600 }}
                        >
                          🕐 候补 {stat.waitlist_count}
                        </span>
                      )}
                      {stat.promoted_count > 0 && (
                        <span
                          className="wait-promoted"
                          style={{ color: "#10b981", fontSize: "12px" }}
                        >
                          补位 {stat.promotion_log_count || stat.promoted_count}
                        </span>
                      )}
                      {!stat.waitlist_count &&
                        !stat.promoted_count &&
                        !stat.promotion_log_count && (
                          <span className="text-muted">-</span>
                        )}
                    </div>
                  </td>
                  <td className="text-sm text-muted">
                    {activity.start_date} ~ {activity.end_date}
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEditModal(activity)}
                    >
                      编辑
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      style={{ marginLeft: "8px" }}
                      onClick={() => handleDelete(activity.id)}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div
            className="modal-content large"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">
                {editingActivity ? "编辑活动" : "新建活动"}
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
                <div className="form-row">
                  <div className="form-group" style={{ flex: 2 }}>
                    <label>活动标题</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>活动类型</label>
                    <select
                      className="form-control"
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                    >
                      <option value="checkin">打卡集章</option>
                      <option value="strategy">攻略征集</option>
                      <option value="story">故事分享</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>所属城市</label>
                    <select
                      className="form-control"
                      value={formData.city_id}
                      onChange={(e) =>
                        setFormData({ ...formData, city_id: e.target.value })
                      }
                    >
                      {cities.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>活动状态</label>
                    <select
                      className="form-control"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                    >
                      <option value="warmup">预热中</option>
                      <option value="ongoing">进行中</option>
                      <option value="ended">已收官</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>奖励积分</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.reward_points}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          reward_points: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>名额上限</label>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      value={formData.max_participants}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          max_participants: Math.max(
                            0,
                            parseInt(e.target.value) || 0,
                          ),
                        })
                      }
                      placeholder="0表示不限名额"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>开始日期</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.start_date}
                      onChange={(e) =>
                        setFormData({ ...formData, start_date: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>结束日期</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.end_date}
                      onChange={(e) =>
                        setFormData({ ...formData, end_date: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>封面图片URL</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.cover_image}
                    onChange={(e) =>
                      setFormData({ ...formData, cover_image: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>活动描述</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>参与方式</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={formData.participation_method}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        participation_method: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>奖励说明</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={formData.reward_description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        reward_description: e.target.value,
                      })
                    }
                  />
                </div>

                {formData.type === "checkin" && (
                  <div className="form-group">
                    <div
                      className="flex-between"
                      style={{ marginBottom: "12px" }}
                    >
                      <label style={{ marginBottom: 0 }}>打卡站点</label>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={addCheckpoint}
                      >
                        + 添加站点
                      </button>
                    </div>
                    {formData.checkpoints.map((cp, idx) => (
                      <div key={idx} className="checkpoint-input-row">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="站点名称"
                          value={cp.name}
                          onChange={(e) =>
                            updateCheckpoint(idx, "name", e.target.value)
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => removeCheckpoint(idx)}
                        >
                          删除
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
        .activity-cell {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .activity-cell img {
          width: 50px;
          height: 50px;
          border-radius: 6px;
          object-fit: cover;
        }
        .modal-content.large {
          max-width: 800px;
        }
        .form-row {
          display: flex;
          gap: 16px;
        }
        .form-row .form-group {
          flex: 1;
        }
        .checkpoint-input-row {
          display: flex;
          gap: 10px;
          margin-bottom: 10px;
          align-items: center;
        }
        .checkpoint-input-row .form-control {
          flex: 1;
        }
        .cell-slot {
          min-width: 120px;
        }
        .slot-main {
          margin-bottom: 6px;
        }
        .progress-bar-mini {
          width: 100%;
          height: 6px;
          background: #e5e7eb;
          border-radius: 3px;
          overflow: hidden;
        }
        .progress-fill-mini {
          height: 100%;
          border-radius: 3px;
          transition: width 0.3s;
        }
        .cell-waitlist {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .text-success { color: #10b981; }
        .text-danger { color: #ef4444; }
        .font-bold { font-weight: 700; }
      `}</style>
    </div>
  );
}

export default Activities;
