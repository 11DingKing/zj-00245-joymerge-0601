const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dbDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(path.join(dbDir, "tielv.db"));

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

console.log("开始创建数据表...");

db.exec(`
  CREATE TABLE IF NOT EXISTS cities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    city_id INTEGER,
    cover_image TEXT,
    status TEXT DEFAULT 'warmup',
    start_date DATE,
    end_date DATE,
    reward_points INTEGER DEFAULT 0,
    participation_method TEXT,
    reward_description TEXT,
    max_participants INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (city_id) REFERENCES cities(id)
  );

  CREATE TABLE IF NOT EXISTS waitlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activity_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    status TEXT DEFAULT 'waiting',
    queue_position INTEGER,
    promoted_at DATETIME,
    notified INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS promotion_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activity_id INTEGER NOT NULL,
    waitlist_id INTEGER,
    user_id INTEGER NOT NULL,
    source_participation_id INTEGER,
    cancelled_user_id INTEGER,
    promoted_from_position INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    nickname TEXT,
    avatar TEXT,
    points INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS participations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    activity_id INTEGER NOT NULL,
    status TEXT DEFAULT 'pending',
    content TEXT,
    images TEXT,
    review_note TEXT,
    points_awarded INTEGER DEFAULT 0,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    reviewed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (activity_id) REFERENCES activities(id)
  );

  CREATE TABLE IF NOT EXISTS rewards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    points_cost INTEGER NOT NULL,
    total_quantity INTEGER NOT NULL,
    remaining_quantity INTEGER NOT NULL,
    status TEXT DEFAULT 'active',
    valid_days INTEGER DEFAULT 30,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    reward_id INTEGER NOT NULL,
    redemption_id INTEGER NOT NULL,
    coupon_code TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'pending',
    expire_date DATE NOT NULL,
    used_at DATETIME,
    verify_note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (reward_id) REFERENCES rewards(id),
    FOREIGN KEY (redemption_id) REFERENCES redemptions(id)
  );

  CREATE TABLE IF NOT EXISTS redemptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    reward_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    points_spent INTEGER NOT NULL,
    redeemed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (reward_id) REFERENCES rewards(id)
  );

  CREATE TABLE IF NOT EXISTS checkpoints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activity_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (activity_id) REFERENCES activities(id)
  );

  CREATE TABLE IF NOT EXISTS user_checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    checkpoint_id INTEGER NOT NULL,
    participation_id INTEGER NOT NULL,
    checked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (checkpoint_id) REFERENCES checkpoints(id),
    FOREIGN KEY (participation_id) REFERENCES participations(id)
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log("数据表创建完成，开始插入示例数据...");

const insertCity = db.prepare(
  "INSERT OR IGNORE INTO cities (name, description, image_url) VALUES (?, ?, ?)",
);
const insertActivity = db.prepare(
  "INSERT INTO activities (title, type, description, city_id, cover_image, status, start_date, end_date, reward_points, participation_method, reward_description, max_participants) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
);
const insertUser = db.prepare(
  "INSERT OR IGNORE INTO users (username, nickname, avatar, points) VALUES (?, ?, ?, ?)",
);
const insertReward = db.prepare(
  "INSERT OR IGNORE INTO rewards (name, type, description, image_url, points_cost, total_quantity, remaining_quantity, status, valid_days) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
);
const insertCoupon = db.prepare(
  "INSERT OR IGNORE INTO coupons (user_id, reward_id, redemption_id, coupon_code, status, expire_date) VALUES (?, ?, ?, ?, ?, ?)",
);
const insertAdmin = db.prepare(
  "INSERT OR IGNORE INTO admins (username, password) VALUES (?, ?)",
);
const insertCheckpoint = db.prepare(
  "INSERT INTO checkpoints (activity_id, name, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)",
);
const insertParticipation = db.prepare(
  "INSERT INTO participations (user_id, activity_id, status, content, images, points_awarded, submitted_at, reviewed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
);
const insertRedemption = db.prepare(
  "INSERT INTO redemptions (user_id, reward_id, quantity, points_spent) VALUES (?, ?, ?, ?)",
);
const selectCityIds = db.prepare("SELECT id FROM cities ORDER BY id");
const selectUserIds = db.prepare("SELECT id FROM users ORDER BY id");
const selectActivityIds = db.prepare("SELECT id FROM activities ORDER BY id");
const selectRewardIds = db.prepare("SELECT id FROM rewards ORDER BY id");

const cities = [
  {
    name: "北京",
    description: "首都北京，千年古都，长城脚下的红色列车之旅",
    image_url:
      "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800",
  },
  {
    name: "西安",
    description: "十三朝古都，丝绸之路起点，兵马俑的故乡",
    image_url:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800",
  },
  {
    name: "成都",
    description: "天府之国，熊猫故乡，美食与慢生活的天堂",
    image_url:
      "https://images.unsplash.com/photo-1623998021450-85c29c644e0d?w=800",
  },
  {
    name: "杭州",
    description: "人间天堂，西湖美景，诗意江南",
    image_url:
      "https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800",
  },
  {
    name: "昆明",
    description: "春城昆明，四季如春，民族风情浓郁",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
  },
];

const activities = [
  {
    title: "京张高铁打卡集章之旅",
    type: "checkin",
    description:
      "搭乘京张高铁，沿途打卡八达岭长城、张家口等站点，收集专属纪念章，完成全部打卡即可获得丰厚积分奖励！",
    cityIndex: 0,
    cover_image:
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800",
    status: "ongoing",
    start_date: "2026-05-01",
    end_date: "2026-08-31",
    reward_points: 500,
    participation_method:
      "1. 报名参加活动\n2. 乘坐京张高铁前往各站点\n3. 在每个站点拍照打卡并上传\n4. 运营审核通过后获得积分",
    reward_description:
      "完成全部6个站点打卡，获得500积分；完成3个站点打卡，获得200积分。",
    max_participants: 50,
    checkpoints: [
      "北京北站",
      "八达岭长城站",
      "张家口站",
      "太子城站",
      "延庆站",
      "清河站",
    ],
  },
  {
    title: "西安古城乐游攻略征集",
    type: "strategy",
    description:
      "分享你的西安旅游攻略，无论是美食探店、历史探秘还是小众打卡点，都有机会获得采纳奖励！",
    cityIndex: 1,
    cover_image:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800",
    status: "ongoing",
    start_date: "2026-05-15",
    end_date: "2026-07-31",
    reward_points: 300,
    participation_method:
      "1. 报名参加活动\n2. 撰写你的西安旅游攻略（不少于500字）\n3. 上传攻略及配图\n4. 运营审核采纳后获得积分",
    reward_description: "攻略被采纳可获得300积分，优质攻略额外奖励200积分。",
    max_participants: 100,
    checkpoints: [],
  },
  {
    title: "成都银发旅居故事分享",
    type: "story",
    description:
      "记录您在成都的旅居生活，分享慢时光里的温暖故事，让更多人感受天府之国的魅力。",
    cityIndex: 2,
    cover_image:
      "https://images.unsplash.com/photo-1623998021450-85c29c644e0d?w=800",
    status: "warmup",
    start_date: "2026-07-01",
    end_date: "2026-09-30",
    reward_points: 200,
    participation_method:
      "1. 报名参加活动\n2. 记录您的成都旅居故事\n3. 上传文字和照片\n4. 审核通过获得积分",
    reward_description:
      "故事分享通过审核获得200积分，精选故事额外奖励300积分。",
    max_participants: 30,
    checkpoints: [],
  },
  {
    title: "杭州西湖打卡集章活动",
    type: "checkin",
    description: "环绕西湖十景，打卡集章，感受人间天堂的诗意美景。",
    cityIndex: 3,
    cover_image:
      "https://images.unsplash.com/photo-1599571234909-78fd2d1321d6?w=800",
    status: "ended",
    start_date: "2026-03-01",
    end_date: "2026-05-31",
    reward_points: 400,
    participation_method:
      "1. 报名参加活动\n2. 前往西湖各景点打卡\n3. 上传打卡照片\n4. 审核通过获得积分",
    reward_description: "完成全部10个景点打卡，获得400积分。",
    max_participants: 80,
    checkpoints: [
      "苏堤春晓",
      "断桥残雪",
      "平湖秋月",
      "雷峰夕照",
      "南屏晚钟",
      "曲院风荷",
      "花港观鱼",
      "柳浪闻莺",
      "三潭印月",
      "双峰插云",
    ],
  },
  {
    title: "春城昆明旅居体验征集",
    type: "strategy",
    description: "分享你在昆明的旅居体验，探索四季如春的城市魅力。",
    cityIndex: 4,
    cover_image:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
    status: "ongoing",
    start_date: "2026-04-01",
    end_date: "2026-08-15",
    reward_points: 350,
    participation_method:
      "1. 报名活动\n2. 撰写昆明旅居攻略\n3. 上传作品\n4. 审核通过获得积分",
    reward_description: "攻略采纳获得350积分，精选攻略额外奖励250积分。",
    max_participants: 0,
    checkpoints: [],
  },
];

const rewards = [
  {
    name: "高铁票50元优惠券",
    type: "coupon",
    description: "全国高铁通用50元优惠券，满200可用",
    image_url:
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=400",
    points_cost: 200,
    total_quantity: 100,
    remaining_quantity: 97,
    status: "active",
    valid_days: 30,
  },
  {
    name: "高铁票100元优惠券",
    type: "coupon",
    description: "全国高铁通用100元优惠券，满500可用",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
    points_cost: 500,
    total_quantity: 50,
    remaining_quantity: 48,
    status: "active",
    valid_days: 60,
  },
  {
    name: "铁旅融合文创纪念章",
    type: "merchandise",
    description: "精美文创纪念章套装，含5枚城市主题纪念章",
    image_url:
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400",
    points_cost: 300,
    total_quantity: 200,
    remaining_quantity: 200,
    status: "active",
    valid_days: 0,
  },
  {
    name: "乐游中国主题帆布袋",
    type: "merchandise",
    description: "限量版主题帆布袋，环保时尚，出行必备",
    image_url:
      "https://images.unsplash.com/photo-1597633125097-5a9ae6d2e4f7?w=400",
    points_cost: 150,
    total_quantity: 300,
    remaining_quantity: 300,
    status: "active",
    valid_days: 0,
  },
  {
    name: "城市纪念明信片套装",
    type: "merchandise",
    description: "精选5座旅游城市手绘明信片套装",
    image_url:
      "https://images.unsplash.com/photo-1590246887009-3ae0bbaa5a6f?w=400",
    points_cost: 100,
    total_quantity: 500,
    remaining_quantity: 500,
    status: "active",
    valid_days: 0,
  },
];

const users = [
  {
    username: "traveler001",
    nickname: "行走的风景",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
    points: 850,
  },
  {
    username: "traveler002",
    nickname: "云上的日子",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=2",
    points: 420,
  },
  {
    username: "traveler003",
    nickname: "老顽童",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=3",
    points: 1200,
  },
  {
    username: "traveler004",
    nickname: "背包客小李",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=4",
    points: 180,
  },
  {
    username: "traveler005",
    nickname: "山水之间",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=5",
    points: 650,
  },
];

try {
  const tx = db.transaction(() => {
    cities.forEach((city) => {
      insertCity.run(city.name, city.description, city.image_url);
    });

    const cityIds = selectCityIds.all().map((c) => c.id);
    console.log(`已创建 ${cityIds.length} 个城市`);

    activities.forEach((activity) => {
      const info = insertActivity.run(
        activity.title,
        activity.type,
        activity.description,
        cityIds[activity.cityIndex],
        activity.cover_image,
        activity.status,
        activity.start_date,
        activity.end_date,
        activity.reward_points,
        activity.participation_method,
        activity.reward_description,
        activity.max_participants,
      );

      const activityId = info.lastInsertRowid;

      activity.checkpoints.forEach((name, idx) => {
        insertCheckpoint.run(activityId, name, name + "打卡点", "", idx);
      });
    });
    console.log(`已创建 ${activities.length} 个活动`);

    users.forEach((user) => {
      insertUser.run(user.username, user.nickname, user.avatar, user.points);
    });
    console.log(`已创建 ${users.length} 个用户`);

    rewards.forEach((reward) => {
      insertReward.run(
        reward.name,
        reward.type,
        reward.description,
        reward.image_url,
        reward.points_cost,
        reward.total_quantity,
        reward.remaining_quantity,
        reward.status,
        reward.valid_days,
      );
    });
    console.log(`已创建 ${rewards.length} 个奖励商品`);

    insertAdmin.run("admin", "admin123");
    console.log("已创建管理员账号: admin / admin123");

    const userIds = selectUserIds.all().map((u) => u.id);
    const activityIds = selectActivityIds.all().map((a) => a.id);

    const sampleParticipations = [
      {
        userId: userIds[0],
        activityId: activityIds[0],
        status: "approved",
        content: "完成了全部6个站点打卡，风景太美了！",
        points: 500,
      },
      {
        userId: userIds[1],
        activityId: activityIds[0],
        status: "approved",
        content: "打卡了3个站点，继续加油！",
        points: 200,
      },
      {
        userId: userIds[2],
        activityId: activityIds[0],
        status: "pending",
        content: "刚完成第5个站点，马上就全部完成啦！",
        points: 0,
      },
      {
        userId: userIds[0],
        activityId: activityIds[1],
        status: "approved",
        content:
          "西安三日游攻略：第一天钟鼓楼回民街，第二天兵马俑华清池，第三天大雁塔小寨。",
        points: 300,
      },
      {
        userId: userIds[3],
        activityId: activityIds[1],
        status: "pending",
        content: "西安美食攻略：肉夹馍、凉皮、羊肉泡馍，一个都不能少！",
        points: 0,
      },
      {
        userId: userIds[4],
        activityId: activityIds[1],
        status: "rejected",
        content: "太短了，再详细点吧",
        points: 0,
      },
      {
        userId: userIds[2],
        activityId: activityIds[3],
        status: "approved",
        content: "西湖十景全部打卡完成，太美了！",
        points: 400,
      },
      {
        userId: userIds[1],
        activityId: activityIds[3],
        status: "approved",
        content: "打卡了8个景点",
        points: 300,
      },
      {
        userId: userIds[0],
        activityId: activityIds[4],
        status: "pending",
        content: "昆明真是四季如春，太适合旅居了！",
        points: 0,
      },
      {
        userId: userIds[4],
        activityId: activityIds[4],
        status: "approved",
        content: "昆明旅居一个月的真实体验，气候宜人，节奏缓慢。",
        points: 350,
      },
    ];

    sampleParticipations.forEach((p) => {
      const submittedAt =
        p.status === "approved" || p.status === "rejected"
          ? "2026-05-20 10:00:00"
          : "2026-06-10 15:30:00";
      const reviewedAt =
        p.status === "approved" || p.status === "rejected"
          ? "2026-05-22 14:00:00"
          : null;
      insertParticipation.run(
        p.userId,
        p.activityId,
        p.status,
        p.content,
        "",
        p.points,
        submittedAt,
        reviewedAt,
      );
    });
    console.log(`已创建 ${sampleParticipations.length} 条参与记录`);

    const rewardIds = selectRewardIds.all().map((r) => r.id);

    const sampleRedemptions = [
      { userId: userIds[0], rewardId: rewardIds[0], qty: 1, points: 200 },
      { userId: userIds[1], rewardId: rewardIds[0], qty: 1, points: 200 },
      { userId: userIds[2], rewardId: rewardIds[1], qty: 1, points: 500 },
      { userId: userIds[0], rewardId: rewardIds[1], qty: 1, points: 500 },
      { userId: userIds[3], rewardId: rewardIds[0], qty: 1, points: 200 },
    ];

    const addDays = (dateStr, days) => {
      const d = new Date(dateStr);
      d.setDate(d.getDate() + days);
      return d.toISOString().split("T")[0];
    };

    const sampleCoupons = [
      {
        userId: userIds[0],
        rewardId: rewardIds[0],
        code: "TL20260601001",
        status: "pending",
        expireDate: addDays("2026-06-01", 30),
      },
      {
        userId: userIds[1],
        rewardId: rewardIds[0],
        code: "TL20260515001",
        status: "used",
        expireDate: addDays("2026-05-15", 30),
      },
      {
        userId: userIds[2],
        rewardId: rewardIds[1],
        code: "TL20260401001",
        status: "expired",
        expireDate: addDays("2026-04-01", 60),
      },
      {
        userId: userIds[0],
        rewardId: rewardIds[1],
        code: "TL20260605001",
        status: "pending",
        expireDate: addDays("2026-06-05", 60),
      },
      {
        userId: userIds[3],
        rewardId: rewardIds[0],
        code: "TL20260520001",
        status: "pending",
        expireDate: addDays("2026-05-20", 30),
      },
    ];

    sampleRedemptions.forEach((r, idx) => {
      const info = insertRedemption.run(r.userId, r.rewardId, r.qty, r.points);
      const coupon = sampleCoupons[idx];
      if (coupon) {
        insertCoupon.run(
          coupon.userId,
          coupon.rewardId,
          info.lastInsertRowid,
          coupon.code,
          coupon.status,
          coupon.expireDate,
        );
      }
    });
    console.log(`已创建 ${sampleRedemptions.length} 条兑换记录及对应优惠券`);
  });

  tx();

  console.log("");
  console.log("========================================");
  console.log("  数据库初始化完成！");
  console.log("========================================");
  console.log("  管理员账号: admin / admin123");
  console.log("  城市数量: " + cities.length);
  console.log("  活动数量: " + activities.length);
  console.log("  用户数量: " + users.length);
  console.log("  奖励商品: " + rewards.length);
  console.log("========================================");
} catch (err) {
  console.error("初始化数据库时出错:", err.message);
  console.error(err.stack);
  process.exit(1);
}

db.close();
