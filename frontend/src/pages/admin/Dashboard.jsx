import React, { useState, useEffect } from "react";
import { statsAPI, activitiesAPI } from "../../api";

function Dashboard() {
  const [overview, setOverview] = useState({});
  const [byActivity, setByActivity] = useState([]);
  const [byCity, setByCity] = useState([]);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [ovRes, actRes, cityRes] = await Promise.all([
        statsAPI.getOverview(),
        statsAPI.getByActivity(),
        statsAPI.getByCity(),
      ]);
      setOverview(ovRes.data);
      setByActivity(actRes.data);
      setByCity(cityRes.data);
    } catch (err) {
      console.error("加载统计数据失败", err);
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

  return (
    <div className="dashboard">
      <h2 className="page-title">数据看板</h2>

      <div className="stats-grid">
        <div className="stats-card primary">
          <div className="stats-value">{overview.totalUsers || 0}</div>
          <div className="stats-label">注册用户数</div>
        </div>
        <div className="stats-card success">
          <div className="stats-value">{overview.totalActivities || 0}</div>
          <div className="stats-label">活动总数</div>
        </div>
        <div className="stats-card warning">
          <div className="stats-value">{overview.ongoingActivities || 0}</div>
          <div className="stats-label">进行中活动</div>
        </div>
        <div className="stats-card danger">
          <div className="stats-value">{overview.totalParticipations || 0}</div>
          <div className="stats-label">累计参与人次</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: '#8b5cf6' }}>
          <div className="stats-value" style={{ color: '#8b5cf6' }}>{overview.totalCouponsIssued || 0}</div>
          <div className="stats-label">优惠券发放</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: '#10b981' }}>
          <div className="stats-value" style={{ color: '#10b981' }}>{overview.totalCouponsUsed || 0}</div>
          <div className="stats-label">优惠券已核销</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: '#ef4444' }}>
          <div className="stats-value" style={{ color: '#ef4444' }}>{overview.totalCouponsExpired || 0}</div>
          <div className="stats-label">优惠券已过期</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: '#6b7280' }}>
          <div className="stats-value" style={{ color: '#6b7280' }}>{overview.totalPoints || 0}</div>
          <div className="stats-label">用户总积分</div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3 className="section-title">活动参与排行</h3>
        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>活动名称</th>
                <th>类型</th>
                <th>状态</th>
                <th>城市</th>
                <th>参与人次</th>
                <th>通过数</th>
                <th>发放积分</th>
              </tr>
            </thead>
            <tbody>
              {byActivity.map((item) => (
                <tr key={item.id}>
                  <td className="font-bold">{item.title}</td>
                  <td>
                    <span className={`badge badge-${item.type}`}>
                      {getTypeLabel(item.type)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${item.status}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </td>
                  <td>{item.city_name || "-"}</td>
                  <td>{item.participation_count}</td>
                  <td>{item.approved_count}</td>
                  <td className="points">{item.total_points_awarded || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <h3 className="section-title">城市数据统计</h3>
        <div className="city-stats">
          {byCity.map((city) => (
            <div key={city.id} className="city-stat-card">
              <img src={city.image_url} alt={city.name} />
              <div className="city-stat-info">
                <h4>{city.name}</h4>
                <div className="city-stat-numbers">
                  <div>
                    <span className="num">{city.activity_count}</span>
                    <span className="label">活动数</span>
                  </div>
                  <div>
                    <span className="num">{city.participation_count}</span>
                    <span className="label">参与人次</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .page-title {
          font-size: 24px;
          margin-bottom: 24px;
          color: #1f2937;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 32px;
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
          font-size: 36px;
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
        .data-table {
          overflow-x: auto;
        }
        .data-table table {
          width: 100%;
        }
        .city-stats {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
        }
        .city-stat-card {
          border-radius: 10px;
          overflow: hidden;
          background: #f9fafb;
        }
        .city-stat-card img {
          width: 100%;
          height: 100px;
          object-fit: cover;
        }
        .city-stat-info {
          padding: 12px;
        }
        .city-stat-info h4 {
          font-size: 15px;
          margin-bottom: 10px;
        }
        .city-stat-numbers {
          display: flex;
          justify-content: space-between;
        }
        .city-stat-numbers > div {
          text-align: center;
        }
        .city-stat-numbers .num {
          display: block;
          font-size: 20px;
          font-weight: 700;
          color: #3b82f6;
        }
        .city-stat-numbers .label {
          font-size: 12px;
          color: #9ca3af;
        }
        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .city-stats {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
