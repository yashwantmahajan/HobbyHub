# 🎨 HobbyHub — Online Hobby Classes Platform

<div align="center">

![HobbyHub Banner](images/hero_banner.png)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Site-7c529c?style=for-the-badge&logo=google-chrome)](https://yashwantmahajan.github.io/HobbyHub)
[![GitHub Stars](https://img.shields.io/github/stars/yashwantmahajan/HobbyHub?style=for-the-badge&color=40324d)](https://github.com/yashwantmahajan/HobbyHub/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![PRD](https://img.shields.io/badge/Status-Production%20Ready-green?style=for-the-badge)](https://github.com/yashwantmahajan/HobbyHub)

**HobbyHub** is a premium online hobby classes platform designed to connect passionate learners with expert instructors across creative disciplines — Painting, Pottery, Digital Art, Culinary Arts, Photography, Music, and more.

> 🚀 *This repository contains the fully designed frontend. Below you'll find the complete architecture for building the paid, production-grade full-stack version with a real backend.*

</div>

---

## 📸 Screenshots

| Hero Section | Class Cards | Student Dashboard |
|:---:|:---:|:---:|
| ![Hero](images/hero_banner.png) | ![Cards](images/painting_class.png) | ![Dashboard](images/instructor.png) |

---

## ✨ Features (Current Frontend)

- 🎯 **Advanced Filtering** — Filter by Category, Skill Level, Price Range, and Duration
- 🃏 **Class Cards** — Rich cards with level badges, ratings, instructor info & enroll CTA
- 📖 **Class Detail View** — Curriculum accordion, student reviews, sticky enrollment sidebar
- 📊 **Student Dashboard** — Progress bars, learning streaks, recently viewed, certificates
- 💜 **Wishlist Toggle** — Save favorite classes with one click
- 📱 **Fully Responsive** — Optimized for Desktop, Tablet & Mobile
- ♿ **WCAG 2.2 AA** — Semantic HTML, ARIA labels, focus-visible, keyboard navigation
- ⚡ **Micro-animations** — Smooth hover, scroll-triggered, and transition effects

---

## 🗂️ Project Structure (Frontend)

```
HobbyHub/
├── index.html          # Main page — all sections
├── style.css           # Creative Hub Design System (tokens + components)
├── app.js              # Interactive JS (filters, accordion, wishlist, progress)
├── images/
│   ├── hero_banner.png
│   ├── painting_class.png
│   ├── pottery_class.png
│   ├── digital_art_class.png
│   ├── culinary_class.png
│   ├── photography_class.png
│   ├── music_class.png
│   └── instructor.png
└── README.md
```

---

## 🏗️ Full-Stack Paid Platform — Architecture & Backend Guide

> The following section outlines how to transform this frontend into a **production-grade, revenue-generating platform** with a complete backend.

### 🔧 Recommended Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | HTML / CSS / JS → **Next.js** | SSR, routing, performance |
| **Backend API** | **Node.js + Express.js** | REST API server |
| **Database** | **PostgreSQL** (primary) + **Redis** (cache) | Data + session storage |
| **Auth** | **JWT + OAuth2** (Google, GitHub) | Secure user sessions |
| **Payments** | **Stripe / Razorpay** | Course purchases & subscriptions |
| **Media** | **AWS S3 + CloudFront** | Video hosting & delivery |
| **Email** | **SendGrid / Nodemailer** | Transactional emails |
| **Search** | **Elasticsearch / Algolia** | Fast class discovery |
| **Deployment** | **AWS EC2 / Railway / Vercel** | Hosting & CI/CD |

---

### 🗄️ Database Schema (PostgreSQL)

```sql
-- Users
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  password    TEXT,                        -- bcrypt hashed
  avatar_url  TEXT,
  role        VARCHAR(20) DEFAULT 'student', -- student | instructor | admin
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Categories
CREATE TABLE categories (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(80) UNIQUE NOT NULL,
  icon  VARCHAR(10)
);

-- Courses
CREATE TABLE courses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         VARCHAR(200) NOT NULL,
  description   TEXT,
  instructor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category_id   INT REFERENCES categories(id),
  skill_level   VARCHAR(20),               -- beginner | intermediate | advanced
  price         DECIMAL(10,2) NOT NULL,
  thumbnail_url TEXT,
  is_published  BOOLEAN DEFAULT false,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Lessons
CREATE TABLE lessons (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id  UUID REFERENCES courses(id) ON DELETE CASCADE,
  title      VARCHAR(200),
  video_url  TEXT,
  duration   INT,                          -- seconds
  position   INT,
  is_free    BOOLEAN DEFAULT false
);

-- Enrollments
CREATE TABLE enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  course_id   UUID REFERENCES courses(id),
  enrolled_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

-- Progress Tracking
CREATE TABLE lesson_progress (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES users(id),
  lesson_id    UUID REFERENCES lessons(id),
  completed    BOOLEAN DEFAULT false,
  watched_secs INT DEFAULT 0,
  updated_at   TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- Reviews
CREATE TABLE reviews (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  rating    INT CHECK (rating BETWEEN 1 AND 5),
  body      TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

-- Orders / Payments
CREATE TABLE orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES users(id),
  course_id        UUID REFERENCES courses(id),
  amount           DECIMAL(10,2),
  currency         VARCHAR(10) DEFAULT 'INR',
  payment_gateway  VARCHAR(30),            -- stripe | razorpay
  payment_id       TEXT,                   -- gateway transaction ID
  status           VARCHAR(20) DEFAULT 'pending', -- pending | paid | failed
  created_at       TIMESTAMP DEFAULT NOW()
);

-- Certificates
CREATE TABLE certificates (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  course_id   UUID REFERENCES courses(id),
  issued_at   TIMESTAMP DEFAULT NOW(),
  cert_url    TEXT
);
```

---

### 🔌 REST API Endpoints

#### 🔐 Authentication
```
POST   /api/auth/register        # Register new user
POST   /api/auth/login           # Login → returns JWT
POST   /api/auth/logout          # Invalidate token
GET    /api/auth/me              # Get current user profile
POST   /api/auth/google          # Google OAuth2 login
POST   /api/auth/refresh         # Refresh access token
```

#### 📚 Courses
```
GET    /api/courses              # List all published courses (filter, search, paginate)
GET    /api/courses/:id          # Get single course details
POST   /api/courses              # Create course [Instructor only]
PUT    /api/courses/:id          # Update course [Instructor only]
DELETE /api/courses/:id          # Delete course [Admin only]
GET    /api/courses/:id/lessons  # Get course curriculum
```

#### 👤 Users & Dashboard
```
GET    /api/users/dashboard      # Student stats (streak, progress, certs)
GET    /api/users/my-courses     # Enrolled courses with progress
GET    /api/users/wishlist       # Saved/wishlisted courses
POST   /api/users/wishlist/:id   # Add to wishlist
DELETE /api/users/wishlist/:id   # Remove from wishlist
```

#### 📈 Progress
```
GET    /api/progress/:courseId          # Get progress for a course
POST   /api/progress/lesson/:lessonId   # Mark lesson complete / update watch time
```

#### 💳 Payments
```
POST   /api/payments/create-order       # Initiate Razorpay / Stripe order
POST   /api/payments/verify             # Verify payment & enroll user
GET    /api/payments/history            # User's order history
```

#### ⭐ Reviews
```
GET    /api/reviews/:courseId           # Get reviews for a course
POST   /api/reviews/:courseId           # Submit a review [Enrolled students]
DELETE /api/reviews/:reviewId           # Delete review [Admin]
```

#### 🏆 Certificates
```
GET    /api/certificates                # My certificates
POST   /api/certificates/generate/:courseId  # Issue certificate on 100% completion
```

---

### 💳 Payment Integration (Razorpay)

```javascript
// backend/routes/payments.js
const Razorpay = require('razorpay');
const crypto  = require('crypto');

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

// Step 1: Create order
router.post('/create-order', authenticate, async (req, res) => {
  const { courseId } = req.body;
  const course = await Course.findById(courseId);
  const order = await razorpay.orders.create({
    amount:   course.price * 100,   // paise
    currency: 'INR',
    receipt:  `order_${Date.now()}`,
  });
  res.json({ orderId: order.id, amount: order.amount, key: process.env.RAZORPAY_KEY_ID });
});

// Step 2: Verify payment signature
router.post('/verify', authenticate, async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const body   = razorpay_order_id + '|' + razorpay_payment_id;
  const digest = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET)
                       .update(body).digest('hex');
  if (digest !== razorpay_signature) return res.status(400).json({ error: 'Invalid signature' });

  // Enroll user
  await Enrollment.create({ userId: req.user.id, courseId: req.body.courseId });
  await Order.update({ status: 'paid', paymentId: razorpay_payment_id }, { where: { orderId: razorpay_order_id } });
  res.json({ success: true, message: 'Enrollment successful!' });
});
```

---

### 🔐 JWT Auth Middleware

```javascript
// backend/middleware/authenticate.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token expired or invalid' });
  }
};
```

---

### 📦 Backend Folder Structure

```
backend/
├── server.js                  # Entry point
├── config/
│   ├── db.js                  # PostgreSQL connection (pg / sequelize)
│   └── redis.js               # Redis session store
├── middleware/
│   ├── authenticate.js        # JWT guard
│   ├── authorize.js           # Role-based access (admin, instructor)
│   └── rateLimiter.js         # express-rate-limit
├── routes/
│   ├── auth.js
│   ├── courses.js
│   ├── lessons.js
│   ├── payments.js
│   ├── progress.js
│   ├── reviews.js
│   ├── certificates.js
│   └── users.js
├── controllers/               # Business logic per route
├── models/                    # Sequelize ORM models
├── services/
│   ├── emailService.js        # SendGrid transactional emails
│   ├── uploadService.js       # AWS S3 file upload
│   └── certService.js         # PDF certificate generation (PDFKit)
└── .env
```

---

### ⚙️ Environment Variables

```env
# Server
PORT=5000
NODE_ENV=production

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hobbyhub
DB_USER=postgres
DB_PASS=yourpassword

# Auth
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

# Razorpay
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx
RAZORPAY_SECRET=your_razorpay_secret

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_BUCKET_NAME=hobbyhub-media
AWS_REGION=ap-south-1

# Redis
REDIS_URL=redis://localhost:6379

# Email
SENDGRID_API_KEY=SG.xxxxxxxxxx
FROM_EMAIL=noreply@hobbyhub.com
```

---

### 🚀 Deployment Guide

#### Option A — Railway (Easiest)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

#### Option B — AWS EC2 + Nginx
```bash
# 1. SSH into your EC2 instance
ssh -i key.pem ubuntu@your-ec2-ip

# 2. Install Node, Nginx, PM2
sudo apt update && sudo apt install nodejs nginx -y
npm install -g pm2

# 3. Clone & start
git clone https://github.com/yashwantmahajan/HobbyHub.git
cd HobbyHub/backend
npm install
pm2 start server.js --name hobbyhub

# 4. Configure Nginx reverse proxy
# /etc/nginx/sites-available/hobbyhub
server {
    listen 80;
    server_name yourdomain.com;
    location / { proxy_pass http://localhost:5000; }
}
```

#### Option C — Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

---

## 🎨 Design System — Creative Hub

| Token | Value | Usage |
|-------|-------|-------|
| `color.primary` | `#40324d` | Buttons, headings, nav |
| `color.accent` | `#7c529c` | Links, tags, borders |
| `color.surface` | `#fcf9f8` | Page background |
| `font.family` | `Open Sans` | All text |
| `radius.xs` | `50px` | Buttons, chips (pill style) |
| `motion.fast` | `400ms` | Hover, card transitions |
| `motion.instant` | `300ms` | Focus, colour changes |

---

## 📊 Success Metrics (PRD)

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Course Completion Rate | > 60% | `lesson_progress` table |
| Explore → Enroll Conversion | > 8% | Order funnel analytics |
| Daily Active Users | 500+ (Month 3) | Session logs / Redis |
| Learning Streak Growth | +20% MoM | `users.streak` field |
| Revenue per User | ₹1,200/month avg | Orders aggregate |

---

## 🛣️ Roadmap

- [x] Frontend — Hero, Categories, Filter, Cards, Detail, Dashboard
- [x] Design system — Creative Hub tokens
- [x] Responsive layout & accessibility (WCAG 2.2 AA)
- [ ] Backend REST API (Node.js + PostgreSQL)
- [ ] Auth — JWT + Google OAuth2
- [ ] Razorpay / Stripe payment gateway
- [ ] Video player with progress tracking
- [ ] Instructor dashboard & course builder
- [ ] Certificate PDF generation
- [ ] Admin panel (user management, analytics)
- [ ] Mobile app (React Native)

---

## 🤝 Contributing

```bash
# Fork the repo, then:
git clone https://github.com/yashwantmahajan/HobbyHub.git
git checkout -b feature/your-feature
git commit -m "feat: add your feature"
git push origin feature/your-feature
# Open a Pull Request
```

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with 💜 by [Yashwant Mahajan](https://github.com/yashwantmahajan)

⭐ **Star this repo if you found it useful!**

</div>
