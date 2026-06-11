import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { activitiesAPI, citiesAPI } from "../api";

function Activities() {
  const [activities, setActivities] = useState([]);
  const [cities, setCities] = useState([]);
  const [activeType, setActiveType] = useState("all");
  const [activeCity, setActiveCity] = useState("all");
  const [activeStatus, setActiveStatus] = useState("all");

  useEffect(() => {
    loadCities();
    loadActivities();
  }, []);

  useEffect(() => {
    loadActivities();
  }, [activeType, activeCity, activeStatus]);

  const loadCities = async () => {
    try {
      const res = await citiesAPI.getAll();
      setCities(res.data);
    } catch (err) {
      console.error("加载城市失败", err);
    }
  };

  const loadActivities = async () => {
    try {
      const params = {};
      if (activeType !== "all") params.type = activeType;
      if (activeCity !== "all") params.cityId = activeCity;
      if (activeStatus !== "all") params.status = activeStatus;
      const res = await activitiesAPI.getAll(params);
      setActivities(res.data);
    } catch (err) {
      console.error("加载活动失败", err);
    }
  };

  const typeOptions = [
    { value: "all", label: "全部类型" },
    { value: "checkin", label: "打卡集章" },
    { value: "strategy", label: "攻略征集" },
    { value: "story", label: "故事分享" },
  ];

  const statusOptions = [
    { value: "all", label: "全部状态" },
    { value: "warmup", label: "预热中" },
    { value: "ongoing", label: "进行中" },
    { value: "ended", label: "已收官" },
  ];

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
    <div className="activities-page">
      <div className="page-header">
        <div className="container">
          <h1>活动中心</h1>
          <p>参与丰富的铁旅融合主题活动，赢取积分好礼</p>
        </div>
      </div>

      <div className="container section">
        <div className="filter-bar">
          <div className="filter-group">
            <span className="filter-label">活动类型：</span>
            {typeOptions.map((opt) => (
              <button
                key={opt.value}
                className={`filter-btn ${activeType === opt.value ? "active" : ""}`}
                onClick={() => setActiveType(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="filter-group">
            <span className="filter-label">活动状态：</span>
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                className={`filter-btn ${activeStatus === opt.value ? "active" : ""}`}
                onClick={() => setActiveStatus(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="filter-group">
            <span className="filter-label">沿线城市：</span>
            <select
              className="form-control"
              style={{ width: "150px", padding: "8px 12px" }}
              value={activeCity}
              onChange={(e) => setActiveCity(e.target.value)}
            >
              <option value="all">全部城市</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activities.length > 0 ? (
          <div className="grid grid-3">
            {activities.map((activity) => (
              <Link
                key={activity.id}
                to={`/activities/${activity.id}`}
                className="card activity-card"
              >
                <div className="activity-cover">
                  <img src={activity.cover_image} alt={activity.title} />
                  <div className="activity-badges">
                    <span className={`badge badge-${activity.status}`}>
                      {getStatusLabel(activity.status)}
                    </span>
                    <span className={`badge badge-${activity.type}`}>
                      {getTypeLabel(activity.type)}
                    </span>
                  </div>
                </div>
                <div className="card-body">
                  <h3 className="card-title">{activity.title}</h3>
                  <p className="card-desc">{activity.description}</p>
                  <div className="flex-between">
                    <span className="text-sm text-muted">
                      📍 {activity.city_name}
                    </span>
                    <span className="points">
                      🏆 {activity.reward_points} 积分
                    </span>
                  </div>
                  <div className="mt-4">
                    <span className="text-sm text-muted">
                      活动时间：{activity.start_date} 至 {activity.end_date}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <p>暂无符合条件的活动</p>
          </div>
        )}
      </div>

      <style>{`
        .filter-bar {
          background: white;
          padding: 20px;
          border-radius: 12px;
          margin-bottom: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .filter-group {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }
        .filter-group:last-child {
          margin-bottom: 0;
        }
        .filter-label {
          font-size: 14px;
          color: #6b7280;
          flex-shrink: 0;
        }
        .filter-btn {
          padding: 8px 16px;
          background: #f3f4f6;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.3s;
        }
        .filter-btn.active {
          background: #3b82f6;
          color: white;
        }
        .activity-cover {
          position: relative;
          height: 200px;
          overflow: hidden;
        }
        .activity-cover img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .activity-badges {
          position: absolute;
          top: 12px;
          left: 12px;
          display: flex;
          gap: 8px;
        }
      `}</style>
    </div>
  );
}

export default Activities;
