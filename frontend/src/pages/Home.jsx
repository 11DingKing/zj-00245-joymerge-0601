import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { activitiesAPI, citiesAPI, rewardsAPI } from "../api";

function Home({ currentUser }) {
  const [activities, setActivities] = useState([]);
  const [cities, setCities] = useState([]);
  const [rewards, setRewards] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [actRes, cityRes, rewardRes] = await Promise.all([
        activitiesAPI.getAll({ status: "ongoing" }),
        citiesAPI.getAll(),
        rewardsAPI.getAll({ status: "active" }),
      ]);
      setActivities(actRes.data.slice(0, 6));
      setCities(cityRes.data);
      setRewards(rewardRes.data.slice(0, 4));
    } catch (err) {
      console.error("加载数据失败", err);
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
    <div className="home">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>铁旅融合·乐游中国</h1>
            <p>搭乘旅游列车，打卡美丽中国，收集专属纪念章，兑换精美好礼</p>
            <div className="hero-actions">
              <Link to="/activities" className="btn btn-primary btn-lg">
                立即参与活动
              </Link>
              <Link to="/rewards" className="btn btn-outline btn-lg">
                积分商城
              </Link>
            </div>
          </div>
        </div>
        <div className="hero-decor">🚄</div>
      </section>

      <section className="section container">
        <div className="flex-between" style={{ marginBottom: "24px" }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            热门活动
          </h2>
          <Link to="/activities" className="btn btn-secondary">
            查看全部 →
          </Link>
        </div>
        <div className="grid grid-3">
          {activities.map((activity) => (
            <Link
              key={activity.id}
              to={`/activities/${activity.id}`}
              className="card"
            >
              <img src={activity.cover_image} alt={activity.title} />
              <div className="card-body">
                <div className="flex-between" style={{ marginBottom: "10px" }}>
                  <span className={`badge badge-${activity.status}`}>
                    {getStatusLabel(activity.status)}
                  </span>
                  <span className={`badge badge-${activity.type}`}>
                    {getTypeLabel(activity.type)}
                  </span>
                </div>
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
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" style={{ background: "#f0f9ff" }}>
        <div className="container">
          <h2 className="section-title text-center">沿线城市</h2>
          <p
            className="text-center text-muted"
            style={{ marginBottom: "32px" }}
          >
            沿着铁路线，探索中国最美城市
          </p>
          <div
            className="grid grid-5"
            style={{ gridTemplateColumns: "repeat(5, 1fr)" }}
          >
            {cities.map((city) => (
              <div key={city.id} className="city-card">
                <img src={city.image_url} alt={city.name} />
                <div className="city-overlay">
                  <h3>{city.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="flex-between" style={{ marginBottom: "24px" }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            积分兑换好礼
          </h2>
          <Link to="/rewards" className="btn btn-secondary">
            更多好礼 →
          </Link>
        </div>
        <div className="grid grid-4">
          {rewards.map((reward) => (
            <div key={reward.id} className="card reward-card">
              <img src={reward.image_url} alt={reward.name} />
              <div className="card-body">
                <h3 className="card-title">{reward.name}</h3>
                <p className="card-desc">{reward.description}</p>
                <div className="flex-between">
                  <span className="points">🎫 {reward.points_cost} 积分</span>
                  <span className="text-sm text-muted">
                    剩余 {reward.remaining_quantity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="features">
          <div className="feature-item">
            <div className="feature-icon">🎫</div>
            <h3>打卡集章</h3>
            <p>乘坐旅游列车，沿途打卡集章，收集专属纪念</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">✍️</div>
            <h3>攻略分享</h3>
            <p>分享你的旅行攻略，赢取丰厚积分奖励</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">💝</div>
            <h3>银发旅居</h3>
            <p>记录旅居故事，感受慢生活的美好时光</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🎁</div>
            <h3>积分兑换</h3>
            <p>参与活动赢积分，兑换车票优惠券和文创</p>
          </div>
        </div>
      </section>

      <style>{`
        .hero {
          background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%);
          color: white;
          padding: 80px 0;
          position: relative;
          overflow: hidden;
        }
        .hero-content {
          max-width: 600px;
        }
        .hero h1 {
          font-size: 48px;
          font-weight: 800;
          margin-bottom: 16px;
        }
        .hero p {
          font-size: 18px;
          opacity: 0.9;
          margin-bottom: 32px;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
        }
        .hero .btn-outline {
          border-color: white;
          color: white;
        }
        .hero .btn-outline:hover {
          background: white;
          color: #3b82f6;
        }
        .hero-decor {
          position: absolute;
          right: 10%;
          top: 50%;
          transform: translateY(-50%);
          font-size: 200px;
          opacity: 0.15;
        }
        .city-card {
          position: relative;
          border-radius: 12px;
          overflow: hidden;
          height: 160px;
          cursor: pointer;
        }
        .city-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }
        .city-card:hover img {
          transform: scale(1.1);
        }
        .city-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 16px;
          background: linear-gradient(transparent, rgba(0,0,0,0.7));
          color: white;
        }
        .city-overlay h3 {
          font-size: 18px;
          font-weight: 600;
        }
        .reward-card img {
          height: 160px;
        }
        .features {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        .feature-item {
          text-align: center;
          padding: 32px 24px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .feature-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }
        .feature-item h3 {
          font-size: 18px;
          margin-bottom: 10px;
          color: #1f2937;
        }
        .feature-item p {
          font-size: 14px;
          color: #6b7280;
        }
        @media (max-width: 768px) {
          .hero h1 { font-size: 32px; }
          .hero-decor { display: none; }
          .features { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}

export default Home;
