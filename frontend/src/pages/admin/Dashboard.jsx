import React, { useState, useEffect } from "react";
import { statsAPI, activitiesAPI } from "../../api";

function Dashboard() {
  const [overview, setOverview] = useState({});
  const [byActivity, setByActivity] = useState([]);
  const [byCity, setByCity] = useState([]);
  const [promotionLogs, setPromotionLogs] = useState([]);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [ovRes, actRes, cityRes, logsRes] = await Promise.all([
        statsAPI.getOverview(),
        statsAPI.getByActivity(),
        statsAPI.getByCity(),
        statsAPI.getPromotionLogs({ limit: 20 }),
      ]);
      setOverview(ovRes.data);
      setByActivity(actRes.data);
      setByCity(cityRes.data);
      setPromotionLogs(logsRes.data);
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
          <div className="stats-label">累计通过人次</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#6366f1" }}>
          <div className="stats-value" style={{ color: "#6366f1" }}>
            {overview.totalEnrolled || 0}
          </div>
          <div className="stats-label">当前报名人次</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#f59e0b" }}>
          <div className="stats-value" style={{ color: "#f59e0b" }}>
            {overview.totalWaitlist || 0}
          </div>
          <div className="stats-label">候补人数</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#10b981" }}>
          <div className="stats-value" style={{ color: "#10b981" }}>
            {overview.totalPromoted || 0}
          </div>
          <div className="stats-label">自动补位次数</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#ef4444" }}>
          <div className="stats-value" style={{ color: "#ef4444" }}>
            {overview.totalCancelled || 0}
          </div>
          <div className="stats-label">取消报名人次</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#8b5cf6" }}>
          <div className="stats-value" style={{ color: "#8b5cf6" }}>
            {overview.totalCouponsIssued || 0}
          </div>
          <div className="stats-label">优惠券发放</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#10b981" }}>
          <div className="stats-value" style={{ color: "#10b981" }}>
            {overview.totalCouponsUsed || 0}
          </div>
          <div className="stats-label">优惠券已核销</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#ef4444" }}>
          <div className="stats-value" style={{ color: "#ef4444" }}>
            {overview.totalCouponsExpired || 0}
          </div>
          <div className="stats-label">优惠券已过期</div>
        </div>
        <div className="stats-card" style={{ borderLeftColor: "#6b7280" }}>
          <div className="stats-value" style={{ color: "#6b7280" }}>
            {overview.totalPoints || 0}
          </div>
          <div className="stats-label">用户总积分</div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3 className="section-title">活动参与排行（含名额与候补统计）</h3>
        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>活动名称</th>
                <th>类型</th>
                <th>状态</th>
                <th>城市</th>
                <th>名额 / 已报</th>
                <th>完成率</th>
                <th>候补</th>
                <th>补位</th>
                <th>通过数</th>
                <th>发放积分</th>
              </tr>
            </thead>
            <tbody>
              {byActivity.map((item) => {
                const max = item.max_participants || 0;
                const enrolled = item.participation_count || 0;
                return (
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
                    <td>
                      <div className="slot-cell">
                        <span className="slot-count">
                          <span
                            className={
                              max > 0 && enrolled >= max
                                ? "count-full"
                                : "count-ok"
                            }
                          >
                            {enrolled}
                          </span>
                          <span className="text-muted">
                            / {max > 0 ? max : "不限"}
                          </span>
                        </span>
                        {max > 0 && (
                          <div className="progress-mini">
                            <div
                              className="progress-mini-fill"
                              style={{
                                width: `${Math.min(100, item.fill_rate || 0)}%`,
                                background:
                                  enrolled >= max ? "#ef4444" : "#3b82f6",
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {max > 0 ? (
                        <span
                          className={`fill-rate ${
                            item.fill_rate >= 100 ? "rate-full" : "rate-ok"
                          }`}
                        >
                          {item.fill_rate || 0}%
                        </span>
                      ) : (
                        <span className="text-muted">不限</span>
                      )}
                    </td>
                    <td>
                      {item.waitlist_count > 0 ? (
                        <span className="waitlist-count">
                          🕐 {item.waitlist_count}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      {item.promotion_log_count > 0 ? (
                        <span className="promoted-count">
                          ✅ {item.promotion_log_count}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>{item.approved_count}</td>
                    <td className="points">{item.total_points_awarded || 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-grid">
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
                  {city.waitlist_count > 0 && (
                    <div className="city-waitlist">
                      🕐 候补 {city.waitlist_count} 人
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <h3 className="section-title">最近补位记录</h3>
          {promotionLogs.length > 0 ? (
            <div className="promotion-list">
              {promotionLogs.map((log) => (
                <div key={log.id} className="promotion-item">
                  <div className="promotion-avatar">
                    <span className="promo-icon">🎉</span>
                  </div>
                  <div className="promotion-info">
                    <div className="promotion-title">
                      <strong>
                        {log.user_nickname || `用户${log.user_id}`}
                      </strong>
                      <span className="promotion-action">
                        从候补第 {log.promoted_from_position} 位补位成功
                      </span>
                    </div>
                    <div className="promotion-meta text-sm text-muted">
                      活动：{log.activity_title}
                      {log.cancelled_user_nickname &&
                        ` · 原报名 ${log.cancelled_user_nickname} 取消`}
                      <span className="promotion-time">
                        {" "}
                        · {log.created_at}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-empty">
              <p className="text-muted">暂无补位记录</p>
            </div>
          )}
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
        .dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }
        .city-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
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
          margin-bottom: 8px;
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
        .city-waitlist {
          font-size: 12px;
          color: #f59e0b;
          font-weight: 500;
          padding-top: 6px;
          border-top: 1px dashed #e5e7eb;
        }
        .slot-cell {
          min-width: 130px;
        }
        .slot-count {
          display: block;
          margin-bottom: 4px;
        }
        .count-ok {
          color: #10b981;
          font-weight: 600;
        }
        .count-full {
          color: #ef4444;
          font-weight: 700;
        }
        .progress-mini {
          width: 100%;
          height: 5px;
          background: #e5e7eb;
          border-radius: 3px;
          overflow: hidden;
        }
        .progress-mini-fill {
          height: 100%;
          border-radius: 3px;
        }
        .fill-rate {
          font-weight: 600;
          font-size: 14px;
        }
        .rate-ok { color: #3b82f6; }
        .rate-full { color: #ef4444; }
        .waitlist-count {
          color: #f59e0b;
          font-weight: 600;
          font-size: 14px;
        }
        .promoted-count {
          color: #10b981;
          font-weight: 600;
          font-size: 14px;
        }
        .font-bold { font-weight: 700; }
        .text-muted { color: #9ca3af; }
        .promotion-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .promotion-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          background: #f0fdf4;
          border-radius: 8px;
          border-left: 3px solid #10b981;
        }
        .promotion-avatar {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #d1fae5;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .promo-icon { font-size: 18px; }
        .promotion-info { flex: 1; min-width: 0; }
        .promotion-title {
          font-size: 14px;
          margin-bottom: 4px;
          color: #1f2937;
        }
        .promotion-action {
          margin-left: 6px;
          color: #065f46;
          font-weight: 500;
        }
        .promotion-meta {
          font-size: 12px;
          line-height: 1.5;
        }
        .promotion-time {
          margin-left: 4px;
          font-size: 11px;
          color: #9ca3af;
        }
        .empty-empty {
          padding: 40px 0;
          text-align: center;
        }
        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
          .city-stats {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
