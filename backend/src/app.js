const express = require('express');
const errorHandler = require('./shared/middleware/errorHandler');
const userRouter = require('./modules/user/user.routes');
const activityRouter = require('./modules/activity/activity.routes');
const routePointsRouter = require('./modules/route/route.routes');
const dashboardRouter = require('./modules/dashboard/dashboard.routes');
const oauthRouter = require('./modules/oauth/oauth.routes');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const pool = require('./config/db');

const app = express();

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

app.use(express.json());

app.use(
    session({
        store: new PgSession({
            pool,
            tableName: 'user_sessions',
            createTableIfMissing: true
        }),
        name: 'bhagdaud.sid',
        secret: process.env.SESSION_SECRET,

        resave: false,
        saveUninitialized: false,

        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 10*60*1000
        }
    })
);

app.get('/health', async (req, res) => {
    try {
        const client = await pool.connect();
        const result = await client.query('SELECT NOW()');
        
        res.status(200).json({
            message: 'DB connected',
            dbtime: result.rows[0].now
        });
        client.release();

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: 'DB connection failed',
            error: error
        });
    }
});

// routing
app.use('/api/users', userRouter);
app.use('/api/activities', activityRouter);
app.use('/api/routes', routePointsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/auth', oauthRouter);

app.use(errorHandler);

module.exports = app;