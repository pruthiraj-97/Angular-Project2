const jsonServer = require('json-server');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

const SECRET_KEY = '123456789';
const expiresIn = '1h';

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Helper: Create token
function createToken(payload) {
    return jwt.sign(payload, SECRET_KEY, { expiresIn });
}

// Helper: Verify token
function verifyToken(token) {
    return jwt.verify(token, SECRET_KEY, (err, decode) => decode !== undefined ? decode : err);
}

// Helper: Check if user exists
function isAuthenticated({ email, password }) {
    const user = router.db.get('users').find({ email, password }).value();
    return user;
}

// Login
server.post('/auth/login', (req, res) => {
    const { email, password } = req.body;
    const user = isAuthenticated({ email, password });
    if (!user) {
        const status = 401;
        const message = 'Incorrect email or password';
        res.status(status).json({ status, message });
        return;
    }
    const accessToken = createToken({ email: user.email, id: user.id, role: user.role });
    res.status(200).json({ accessToken, user });
});

// Register
server.post('/auth/register', (req, res) => {
    const { email, password, name } = req.body;
    if (isAuthenticated({ email, password })) {
        const status = 401;
        const message = 'Email already exists';
        res.status(status).json({ status, message });
        return;
    }

    const users = router.db.get('users').value();
    const lastId = users.length > 0 ? Math.max(...users.map(u => u.id)) : 0;
    const newUser = { id: lastId + 1, email, password, name, role: 'user' };

    router.db.get('users').push(newUser).write();

    const accessToken = createToken({ email: newUser.email, id: newUser.id, role: newUser.role });
    res.status(200).json({ accessToken, user: newUser });
});

// Auth Middleware
server.use(/^(?!\/auth).*$/, (req, res, next) => {
    if (req.method === 'GET') {
        // Allow public read access to most resources, customize if needed
        // e.g. /users should be restricted?
        // For assignment: users list is private.
        if (req.path.startsWith('/users')) {
            // Only allow if admin or own user? for now just checking auth
            // Let's rely on standard auth check below for list
        } else {
            // Public feed / posts
            next();
            return;
        }
    }

    // Check Token
    if (req.headers.authorization === undefined || req.headers.authorization.split(' ')[0] !== 'Bearer') {
        const status = 401;
        const message = 'Error in authorization format';
        res.status(status).json({ status, message });
        return;
    }

    try {
        const verifyTokenResult = verifyToken(req.headers.authorization.split(' ')[1]);
        if (verifyTokenResult instanceof Error) {
            const status = 401;
            const message = 'Access token not provided or invalid';
            res.status(status).json({ status, message });
            return;
        }

        req.user = verifyTokenResult; // Attach user to request
        next();
    } catch (err) {
        const status = 401;
        const message = 'Error access_token is revoked';
        res.status(status).json({ status, message });
    }
});


// Middleware: Default to excluding deleted posts for GET /posts
server.use((req, res, next) => {
    if (req.method === 'GET' && (req.path === '/posts' || req.path === '/posts/')) {
        if (req.query.deleted === undefined) {
            req.query.deleted = 'false';
        }
    }
    next();
});

// Authorization Rules (Simulated)
// json-server handles CRUD. We intercept to check permissions.
server.use((req, res, next) => {
    // Only for write operations
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        if (!req.user) {
            // Should be caught by auth middleware, but double check
            res.sendStatus(401);
            return;
        }

        const resource = req.path.split('/')[1]; // e.g. 'posts', 'users'
        const id = req.path.split('/')[2]; // e.g. 1

        if (resource === 'posts') {
            if (req.method === 'POST') {
                // Admin cannot create posts
                if (req.user.role === 'admin') {
                    res.sendStatus(403);
                    return;
                }

                // Any auth user can create
                // Auto-inject authorId
                req.body.authorId = req.user.id;
                req.body.authorName = req.user.email; // Simplified
                next();
            } else if (id) {
                // Edit/Delete
                const post = router.db.get('posts').find({ id: parseInt(id) }).value();
                if (!post) { res.sendStatus(404); return; }

                if (req.user.role === 'admin' || post.authorId === req.user.id) {
                    next();
                } else {
                    res.sendStatus(403);
                }
            } else {
                next();
            }
        } else {
            // Default allow for other resources if authenticated?
            // Likes/Flags etc. assume caller is correct/owner
            next();
        }
    } else {
        next();
    }
});

// Update likesCount on POST/DELETE /likes
server.use((req, res, next) => {
    if (req.path === '/likes' && req.method === 'POST') {
        const postId = Number(req.body.postId);
        if (postId) {
            const post = router.db.get('posts').find({ id: postId }).value();
            if (post) {
                router.db.get('posts').find({ id: postId }).assign({ likesCount: (post.likesCount || 0) + 1 }).write();
            }
        }
    } else if (req.method === 'DELETE' && req.path.startsWith('/likes/')) {
        const likeId = Number(req.path.split('/')[2]);
        const like = router.db.get('likes').find({ id: likeId }).value();
        if (like) {
            const postId = like.postId;
            const post = router.db.get('posts').find({ id: postId }).value();
            if (post) {
                router.db.get('posts').find({ id: postId }).assign({ likesCount: Math.max((post.likesCount || 0) - 1, 0) }).write();
            }
        }
    }
    next();
});

server.use(router);

server.listen(3000, () => {
    console.log('Run Auth API Server');
});
