const fs = require('fs');
const db = require('./db.json');

db.posts = db.posts.map(post => ({
    ...post,
    deleted: post.deleted || false
}));

fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
console.log('Migration complete: Added deleted: false to all posts.');
