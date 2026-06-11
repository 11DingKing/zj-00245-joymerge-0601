const express = require("express");
const cors = require("cors");
const path = require("path");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const db = new Database(path.join(__dirname, "data", "tielv.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "铁旅融合·乐游中国 API 服务正常" });
});

app.get("/api/cities", (req, res) => {
  const cities = db.prepare("SELECT * FROM cities ORDER BY id").all();
  res.json({ data: cities });
});

app.get("/api/activities", (req, res) => {
  const { type, cityId, status } = req.query;

  let sql = `SELECT a.*, c.name as city_name FROM activities a 
             LEFT JOIN cities c ON a.city_id = c.id 
             WHERE 1=1`;
  const params = [];

  if (type) {
    sql += " AND a.type = ?";
    params.push(type);
  }
  if (cityId) {
    sql += " AND a.city_id = ?";
    params.push(cityId);
  }
  if (status) {
    sql += " AND a.status = ?";
    params.push(status);
  }

  sql += " ORDER BY a.created_at DESC";

  const activities = db.prepare(sql).all(...params);
  res.json({ data: activities });
});

app.get("/api/activities/:id", (req, res) => {
  const activity = db
    .prepare(
      `
    SELECT a.*, c.name as city_name, c.description as city_description 
    FROM activities a 
    LEFT JOIN cities c ON a.city_id = c.id 
    WHERE a.id = ?
  `,
    )
    .get(req.params.id);

  if (!activity) {
    return res.status(404).json({ error: "活动不存在" });
  }

  const checkpoints = db
    .prepare(
      "SELECT * FROM checkpoints WHERE activity_id = ? ORDER BY sort_order",
    )
    .all(req.params.id);

  res.json({ data: { ...activity, checkpoints } });
});

app.post("/api/activities", (req, res) => {
  const {
    title,
    type,
    description,
    city_id,
    cover_image,
    status,
    start_date,
    end_date,
    reward_points,
    participation_method,
    reward_description,
    checkpoints,
  } = req.body;

  const info = db
    .prepare(
      `
    INSERT INTO activities (title, type, description, city_id, cover_image, status, start_date, end_date, reward_points, participation_method, reward_description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    )
    .run(
      title,
      type,
      description,
      city_id,
      cover_image,
      status || "warmup",
      start_date,
      end_date,
      reward_points,
      participation_method,
      reward_description,
    );

  if (checkpoints && checkpoints.length > 0) {
    const insertCp = db.prepare(
      "INSERT INTO checkpoints (activity_id, name, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)",
    );
    checkpoints.forEach((cp, idx) => {
      insertCp.run(
        info.lastInsertRowid,
        cp.name,
        cp.description || "",
        cp.image_url || "",
        idx,
      );
    });
  }

  res.json({ data: { id: info.lastInsertRowid } });
});

app.put("/api/activities/:id", (req, res) => {
  const {
    title,
    type,
    description,
    city_id,
    cover_image,
    status,
    start_date,
    end_date,
    reward_points,
    participation_method,
    reward_description,
  } = req.body;

  db.prepare(
    `
    UPDATE activities 
    SET title = ?, type = ?, description = ?, city_id = ?, cover_image = ?, status = ?, start_date = ?, end_date = ?, reward_points = ?, participation_method = ?, reward_description = ?
    WHERE id = ?
  `,
  ).run(
    title,
    type,
    description,
    city_id,
    cover_image,
    status,
    start_date,
    end_date,
    reward_points,
    participation_method,
    reward_description,
    req.params.id,
  );

  res.json({ data: { id: req.params.id } });
});

app.delete("/api/activities/:id", (req, res) => {
  db.prepare("DELETE FROM activities WHERE id = ?").run(req.params.id);
  res.json({ data: { success: true } });
});

app.get("/api/checkpoints/:activityId", (req, res) => {
  const checkpoints = db
    .prepare(
      "SELECT * FROM checkpoints WHERE activity_id = ? ORDER BY sort_order",
    )
    .all(req.params.activityId);
  res.json({ data: checkpoints });
});

app.get("/api/users", (req, res) => {
  const users = db
    .prepare(
      "SELECT id, username, nickname, avatar, points, created_at FROM users ORDER BY id",
    )
    .all();
  res.json({ data: users });
});

app.get("/api/users/:id", (req, res) => {
  const user = db
    .prepare(
      "SELECT id, username, nickname, avatar, points, created_at FROM users WHERE id = ?",
    )
    .get(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "用户不存在" });
  }
  res.json({ data: user });
});

app.post("/api/users", (req, res) => {
  const { username, nickname } = req.body;
  try {
    const info = db
      .prepare(
        "INSERT INTO users (username, nickname, avatar) VALUES (?, ?, ?)",
      )
      .run(
        username,
        nickname || username,
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`,
      );
    const user = db
      .prepare(
        "SELECT id, username, nickname, avatar, points FROM users WHERE id = ?",
      )
      .get(info.lastInsertRowid);
    res.json({ data: user });
  } catch (err) {
    res.status(400).json({ error: "用户名已存在" });
  }
});

app.post("/api/participations", (req, res) => {
  const { user_id, activity_id, content, images } = req.body;

  const activity = db
    .prepare("SELECT status FROM activities WHERE id = ?")
    .get(activity_id);
  if (!activity) {
    return res.status(404).json({ error: "活动不存在" });
  }
  if (activity.status === "ended") {
    return res.status(400).json({ error: "活动已收官，无法报名" });
  }

  const existing = db
    .prepare(
      "SELECT * FROM participations WHERE user_id = ? AND activity_id = ?",
    )
    .get(user_id, activity_id);
  if (existing) {
    return res.status(400).json({ error: "您已报名该活动" });
  }

  const info = db
    .prepare(
      `
    INSERT INTO participations (user_id, activity_id, status, content, images)
    VALUES (?, ?, 'pending', ?, ?)
  `,
    )
    .run(user_id, activity_id, content || "", images || "");

  res.json({ data: { id: info.lastInsertRowid, status: "pending" } });
});

app.get("/api/participations", (req, res) => {
  const { userId, activityId, status } = req.query;

  let sql = `SELECT p.*, a.title as activity_title, a.type as activity_type, 
             u.nickname as user_nickname, u.avatar as user_avatar,
             c.name as city_name
             FROM participations p
             LEFT JOIN activities a ON p.activity_id = a.id
             LEFT JOIN users u ON p.user_id = u.id
             LEFT JOIN cities c ON a.city_id = c.id
             WHERE 1=1`;
  const params = [];

  if (userId) {
    sql += " AND p.user_id = ?";
    params.push(userId);
  }
  if (activityId) {
    sql += " AND p.activity_id = ?";
    params.push(activityId);
  }
  if (status) {
    sql += " AND p.status = ?";
    params.push(status);
  }

  sql += " ORDER BY p.submitted_at DESC";

  const participations = db.prepare(sql).all(...params);
  res.json({ data: participations });
});

app.get("/api/participations/:id", (req, res) => {
  const participation = db
    .prepare(
      `
    SELECT p.*, a.title as activity_title, a.type as activity_type,
           u.nickname as user_nickname, u.avatar as user_avatar
    FROM participations p
    LEFT JOIN activities a ON p.activity_id = a.id
    LEFT JOIN users u ON p.user_id = u.id
    WHERE p.id = ?
  `,
    )
    .get(req.params.id);

  if (!participation) {
    return res.status(404).json({ error: "记录不存在" });
  }

  const checkins = db
    .prepare(
      `
    SELECT uc.*, cp.name as checkpoint_name
    FROM user_checkins uc
    LEFT JOIN checkpoints cp ON uc.checkpoint_id = cp.id
    WHERE uc.participation_id = ?
    ORDER BY uc.checked_at
  `,
    )
    .all(req.params.id);

  res.json({ data: { ...participation, checkins } });
});

app.put("/api/participations/:id/review", (req, res) => {
  const { status, points_awarded, review_note } = req.body;

  const participation = db
    .prepare("SELECT * FROM participations WHERE id = ?")
    .get(req.params.id);
  if (!participation) {
    return res.status(404).json({ error: "记录不存在" });
  }

  const tx = db.transaction(() => {
    const wasPending = participation.status === "pending";

    db.prepare(
      `
      UPDATE participations 
      SET status = ?, points_awarded = ?, review_note = ?, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    ).run(status, points_awarded || 0, review_note || "", req.params.id);

    if (wasPending && status === "approved" && points_awarded > 0) {
      db.prepare("UPDATE users SET points = points + ? WHERE id = ?").run(
        points_awarded,
        participation.user_id,
      );
    }
  });

  tx();

  res.json({ data: { success: true } });
});

app.put("/api/participations/:id/submit", (req, res) => {
  const { content, images } = req.body;

  const participation = db
    .prepare(
      `
    SELECT p.*, a.status as activity_status
    FROM participations p
    LEFT JOIN activities a ON p.activity_id = a.id
    WHERE p.id = ?
  `,
    )
    .get(req.params.id);
  if (!participation) {
    return res.status(404).json({ error: "参与记录不存在" });
  }
  if (participation.activity_status === "ended") {
    return res.status(400).json({ error: "活动已收官，无法提交作品" });
  }

  db.prepare(
    `
    UPDATE participations 
    SET content = ?, images = ?, status = 'pending', submitted_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `,
  ).run(content || "", images || "", req.params.id);

  res.json({ data: { success: true } });
});

app.post("/api/checkins", (req, res) => {
  const { user_id, checkpoint_id, participation_id } = req.body;

  const checkpoint = db
    .prepare(
      `
    SELECT cp.*, a.status as activity_status
    FROM checkpoints cp
    LEFT JOIN activities a ON cp.activity_id = a.id
    WHERE cp.id = ?
  `,
    )
    .get(checkpoint_id);
  if (!checkpoint) {
    return res.status(404).json({ error: "打卡点不存在" });
  }
  if (checkpoint.activity_status === "ended") {
    return res.status(400).json({ error: "活动已收官，无法打卡" });
  }

  const existing = db
    .prepare(
      "SELECT * FROM user_checkins WHERE user_id = ? AND checkpoint_id = ?",
    )
    .get(user_id, checkpoint_id);
  if (existing) {
    return res.status(400).json({ error: "该打卡点已打卡" });
  }

  const info = db
    .prepare(
      `
    INSERT INTO user_checkins (user_id, checkpoint_id, participation_id)
    VALUES (?, ?, ?)
  `,
    )
    .run(user_id, checkpoint_id, participation_id);

  res.json({ data: { id: info.lastInsertRowid } });
});

app.get("/api/checkins/user/:userId", (req, res) => {
  const { activityId } = req.query;

  let sql = `SELECT uc.*, cp.name as checkpoint_name, cp.activity_id
             FROM user_checkins uc
             LEFT JOIN checkpoints cp ON uc.checkpoint_id = cp.id
             WHERE uc.user_id = ?`;
  const params = [req.params.userId];

  if (activityId) {
    sql += " AND cp.activity_id = ?";
    params.push(activityId);
  }

  const checkins = db.prepare(sql).all(...params);
  res.json({ data: checkins });
});

app.get("/api/rewards", (req, res) => {
  const { type, status } = req.query;

  let sql = "SELECT * FROM rewards WHERE 1=1";
  const params = [];

  if (type) {
    sql += " AND type = ?";
    params.push(type);
  }
  if (status) {
    sql += " AND status = ?";
    params.push(status);
  }

  sql += " ORDER BY created_at DESC";

  const rewards = db.prepare(sql).all(...params);
  res.json({ data: rewards });
});

app.get("/api/rewards/:id", (req, res) => {
  const reward = db
    .prepare("SELECT * FROM rewards WHERE id = ?")
    .get(req.params.id);
  if (!reward) {
    return res.status(404).json({ error: "奖励不存在" });
  }
  res.json({ data: reward });
});

app.post("/api/rewards", (req, res) => {
  const {
    name,
    type,
    description,
    image_url,
    points_cost,
    total_quantity,
    status,
    valid_days,
  } = req.body;

  const info = db
    .prepare(
      `
    INSERT INTO rewards (name, type, description, image_url, points_cost, total_quantity, remaining_quantity, status, valid_days)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    )
    .run(
      name,
      type,
      description,
      image_url,
      points_cost,
      total_quantity,
      total_quantity,
      status || "active",
      type === "coupon" ? valid_days || 30 : 0,
    );

  res.json({ data: { id: info.lastInsertRowid } });
});

app.put("/api/rewards/:id", (req, res) => {
  const {
    name,
    type,
    description,
    image_url,
    points_cost,
    total_quantity,
    remaining_quantity,
    status,
    valid_days,
  } = req.body;

  db.prepare(
    `
    UPDATE rewards 
    SET name = ?, type = ?, description = ?, image_url = ?, points_cost = ?, total_quantity = ?, remaining_quantity = ?, status = ?, valid_days = ?
    WHERE id = ?
  `,
  ).run(
    name,
    type,
    description,
    image_url,
    points_cost,
    total_quantity,
    remaining_quantity,
    status,
    type === "coupon" ? valid_days || 30 : 0,
    req.params.id,
  );

  res.json({ data: { success: true } });
});

const generateCouponCode = () => {
  const prefix = "TL";
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}${date}${random}`;
};

const checkAndMarkExpiredCoupons = () => {
  const today = new Date().toISOString().split("T")[0];
  db.prepare(
    `UPDATE coupons SET status = 'expired' WHERE status = 'pending' AND expire_date < ?`,
  ).run(today);
};

app.post("/api/redemptions", (req, res) => {
  const { user_id, reward_id, quantity } = req.body;
  const qty = quantity || 1;

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(user_id);
  if (!user) {
    return res.status(404).json({ error: "用户不存在" });
  }

  const reward = db
    .prepare("SELECT * FROM rewards WHERE id = ?")
    .get(reward_id);
  if (!reward) {
    return res.status(404).json({ error: "奖励不存在" });
  }

  if (reward.remaining_quantity < qty) {
    return res.status(400).json({ error: "库存不足" });
  }

  const totalPoints = reward.points_cost * qty;
  if (user.points < totalPoints) {
    return res.status(400).json({ error: "积分不足" });
  }

  const tx = db.transaction(() => {
    db.prepare("UPDATE users SET points = points - ? WHERE id = ?").run(
      totalPoints,
      user_id,
    );
    db.prepare(
      "UPDATE rewards SET remaining_quantity = remaining_quantity - ? WHERE id = ?",
    ).run(qty, reward_id);

    const info = db
      .prepare(
        `
      INSERT INTO redemptions (user_id, reward_id, quantity, points_spent)
      VALUES (?, ?, ?, ?)
    `,
      )
      .run(user_id, reward_id, qty, totalPoints);

    if (reward.type === "coupon" && reward.valid_days > 0) {
      const expireDate = new Date();
      expireDate.setDate(expireDate.getDate() + reward.valid_days);
      const expireStr = expireDate.toISOString().split("T")[0];

      const insertCoupon = db.prepare(
        `INSERT INTO coupons (user_id, reward_id, redemption_id, coupon_code, status, expire_date)
         VALUES (?, ?, ?, ?, 'pending', ?)`,
      );

      for (let i = 0; i < qty; i++) {
        insertCoupon.run(
          user_id,
          reward_id,
          info.lastInsertRowid,
          generateCouponCode(),
          expireStr,
        );
      }
    }

    return info.lastInsertRowid;
  });

  const redemptionId = tx();

  res.json({ data: { id: redemptionId } });
});

app.get("/api/redemptions", (req, res) => {
  const { userId } = req.query;

  let sql = `SELECT r.*, rw.name as reward_name, rw.type as reward_type, rw.image_url as reward_image,
             u.nickname as user_nickname
             FROM redemptions r
             LEFT JOIN rewards rw ON r.reward_id = rw.id
             LEFT JOIN users u ON r.user_id = u.id
             WHERE 1=1`;
  const params = [];

  if (userId) {
    sql += " AND r.user_id = ?";
    params.push(userId);
  }

  sql += " ORDER BY r.redeemed_at DESC";

  const redemptions = db.prepare(sql).all(...params);
  res.json({ data: redemptions });
});

app.get("/api/coupons", (req, res) => {
  checkAndMarkExpiredCoupons();
  const { userId, status, rewardId } = req.query;

  let sql = `SELECT c.*, rw.name as reward_name, rw.description as reward_description, rw.points_cost,
             u.nickname as user_nickname, u.username as user_username
             FROM coupons c
             LEFT JOIN rewards rw ON c.reward_id = rw.id
             LEFT JOIN users u ON c.user_id = u.id
             WHERE 1=1`;
  const params = [];

  if (userId) {
    sql += " AND c.user_id = ?";
    params.push(userId);
  }
  if (status) {
    sql += " AND c.status = ?";
    params.push(status);
  }
  if (rewardId) {
    sql += " AND c.reward_id = ?";
    params.push(rewardId);
  }

  sql += " ORDER BY c.created_at DESC";

  const coupons = db.prepare(sql).all(...params);
  res.json({ data: coupons });
});

app.get("/api/coupons/:id", (req, res) => {
  checkAndMarkExpiredCoupons();
  const coupon = db
    .prepare(
      `
    SELECT c.*, rw.name as reward_name, rw.description as reward_description, rw.points_cost,
           u.nickname as user_nickname, u.username as user_username
    FROM coupons c
    LEFT JOIN rewards rw ON c.reward_id = rw.id
    LEFT JOIN users u ON c.user_id = u.id
    WHERE c.id = ?
  `,
    )
    .get(req.params.id);

  if (!coupon) {
    return res.status(404).json({ error: "优惠券不存在" });
  }

  res.json({ data: coupon });
});

app.put("/api/coupons/:id/verify", (req, res) => {
  checkAndMarkExpiredCoupons();
  const { verify_note } = req.body;

  const coupon = db
    .prepare("SELECT * FROM coupons WHERE id = ?")
    .get(req.params.id);
  if (!coupon) {
    return res.status(404).json({ error: "优惠券不存在" });
  }
  if (coupon.status === "used") {
    return res.status(400).json({ error: "优惠券已使用" });
  }
  if (coupon.status === "expired") {
    return res.status(400).json({ error: "优惠券已过期" });
  }

  db.prepare(
    `UPDATE coupons SET status = 'used', used_at = CURRENT_TIMESTAMP, verify_note = ? WHERE id = ?`,
  ).run(verify_note || "", req.params.id);

  res.json({ data: { success: true } });
});

app.get("/api/stats/coupons", (req, res) => {
  checkAndMarkExpiredCoupons();

  const totalIssued = db
    .prepare("SELECT COUNT(*) as count FROM coupons")
    .get().count;
  const totalUsed = db
    .prepare("SELECT COUNT(*) as count FROM coupons WHERE status = 'used'")
    .get().count;
  const totalExpired = db
    .prepare("SELECT COUNT(*) as count FROM coupons WHERE status = 'expired'")
    .get().count;
  const totalPending = db
    .prepare("SELECT COUNT(*) as count FROM coupons WHERE status = 'pending'")
    .get().count;

  const byReward = db
    .prepare(
      `
    SELECT rw.id, rw.name, rw.points_cost,
           COUNT(c.id) as issued_count,
           SUM(CASE WHEN c.status = 'used' THEN 1 ELSE 0 END) as used_count,
           SUM(CASE WHEN c.status = 'expired' THEN 1 ELSE 0 END) as expired_count,
           SUM(CASE WHEN c.status = 'pending' THEN 1 ELSE 0 END) as pending_count
    FROM rewards rw
    LEFT JOIN coupons c ON rw.id = c.reward_id
    WHERE rw.type = 'coupon'
    GROUP BY rw.id
    ORDER BY issued_count DESC
  `,
    )
    .all();

  res.json({
    data: {
      totalIssued,
      totalUsed,
      totalExpired,
      totalPending,
      byReward,
    },
  });
});

app.get("/api/stats/overview", (req, res) => {
  checkAndMarkExpiredCoupons();

  const totalUsers = db
    .prepare("SELECT COUNT(*) as count FROM users")
    .get().count;
  const totalActivities = db
    .prepare("SELECT COUNT(*) as count FROM activities")
    .get().count;
  const totalParticipations = db
    .prepare(
      "SELECT COUNT(*) as count FROM participations WHERE status = 'approved'",
    )
    .get().count;
  const totalPoints =
    db.prepare("SELECT SUM(points) as total FROM users").get().total || 0;

  const ongoingActivities = db
    .prepare(
      "SELECT COUNT(*) as count FROM activities WHERE status = 'ongoing'",
    )
    .get().count;

  const totalCouponsIssued = db
    .prepare("SELECT COUNT(*) as count FROM coupons")
    .get().count;
  const totalCouponsUsed = db
    .prepare("SELECT COUNT(*) as count FROM coupons WHERE status = 'used'")
    .get().count;
  const totalCouponsExpired = db
    .prepare("SELECT COUNT(*) as count FROM coupons WHERE status = 'expired'")
    .get().count;

  res.json({
    data: {
      totalUsers,
      totalActivities,
      ongoingActivities,
      totalParticipations,
      totalPoints,
      totalCouponsIssued,
      totalCouponsUsed,
      totalCouponsExpired,
    },
  });
});

app.get("/api/stats/by-activity", (req, res) => {
  const stats = db
    .prepare(
      `
    SELECT a.id, a.title, a.type, a.status, c.name as city_name,
           COUNT(p.id) as participation_count,
           SUM(CASE WHEN p.status = 'approved' THEN 1 ELSE 0 END) as approved_count,
           SUM(p.points_awarded) as total_points_awarded
    FROM activities a
    LEFT JOIN cities c ON a.city_id = c.id
    LEFT JOIN participations p ON a.id = p.activity_id
    GROUP BY a.id
    ORDER BY participation_count DESC
  `,
    )
    .all();

  res.json({ data: stats });
});

app.get("/api/stats/by-city", (req, res) => {
  const stats = db
    .prepare(
      `
    SELECT c.id, c.name, c.image_url,
           COUNT(a.id) as activity_count,
           COUNT(p.id) as participation_count,
           SUM(CASE WHEN a.type = 'checkin' AND p.status = 'approved' THEN 1 ELSE 0 END) as checkin_complete_count,
           SUM(CASE WHEN a.type = 'strategy' AND p.status = 'approved' THEN 1 ELSE 0 END) as strategy_approved_count
    FROM cities c
    LEFT JOIN activities a ON c.id = a.city_id
    LEFT JOIN participations p ON a.id = p.activity_id
    GROUP BY c.id
    ORDER BY participation_count DESC
  `,
    )
    .all();

  res.json({ data: stats });
});

app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;

  const admin = db
    .prepare(
      "SELECT id, username FROM admins WHERE username = ? AND password = ?",
    )
    .get(username, password);

  if (!admin) {
    return res.status(401).json({ error: "用户名或密码错误" });
  }

  res.json({ data: admin });
});

app.listen(PORT, () => {
  console.log(`🚀 铁旅融合·乐游中国 后端服务已启动`);
  console.log(`📡 服务地址: http://localhost:${PORT}`);
  console.log(`📊 API 健康检查: http://localhost:${PORT}/api/health`);
});
