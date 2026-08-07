# 🏃 BhagDaud

BhagDaud is a full-stack running and activity tracking application built to explore production-grade backend architecture and modern web development practices.

The goal of the project is not only to build a Strava-like application but also to learn and implement scalable backend engineering concepts such as modular architecture, 
authentication, geospatial data handling, analytics, integrations, and performance optimization.

---

## 🎯 Project Goals

* User authentication with JWT
* GPS-based activity tracking
* Route recording and visualization
* Distance, pace, and activity analytics
* Modular and scalable backend architecture
* Integration-ready design (Spotify, YouTube Music, Mappls, etc.)
* React frontend for real users

---

## 🛠️ Tech Stack

### Backend

* Node.js
* Express.js
* PostgreSQL
* JWT Authentication

### Planned

* Redis
* React
* Mappls Maps SDK
* Docker
* CI/CD
* AWS Deployment

---

## 📁 Project Structure

```
bhagdaud/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── user/
│   │   │   ├── activity/
│   │   │   ├── route/
│   │   │   ├── analytics/
│   │   │   └── integrations/
│   │   ├── shared/
│   │   └── server.js
│   └── package.json
│
└── frontend/   (Coming Soon)
```

---

## ✅ Features Implemented

### Authentication

* User Signup
* User Login
* JWT Authentication
* Protected Routes

### Activities

* Create Activity
* Fetch User Activities
* Pagination

### Route Tracking

* Record GPS Route Points
* Retrieve Route Points
* User Ownership Validation
* Distance calculation using GPS coordinates
* Activity completion workflow
* Pace and duration analytics

---

## 🚧 Currently Working On
* Dashboard APIs - Recent Activities, Weekly summary, Weekly Graph
* 


---

## 📌 Planned Features

* Live GPS tracking
* Map visualization
* Activity history dashboard
* Spotify integration
* YouTube Music integration
* Mappls integration
* Personal records
* Weekly and monthly statistics
* Social sharing
* Docker deployment
* AWS deployment

---

## 📖 Learning Objectives

This project is being developed as a long-term engineering project to gain practical experience with:

* Scalable backend architecture
* PostgreSQL database design
* API design
* Authentication & Authorization
* Geospatial systems
* Analytics engines
* Performance optimization
* Production engineering practices

---

## 📅 Development Status

🚧 Active Development

Current Milestone:
Backend Foundation + Activity & Route Tracking

More features will be added incrementally as the project evolves.
