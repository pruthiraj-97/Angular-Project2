
const http = require('http');

// Helper to make a GET request
function get(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    reject(e);
                }
            });
        }).on('error', reject);
    });
}

async function verify() {
    try {
        console.log('Verifying authorId filtering...');

        // 1. Get all posts to see what we have
        const allPosts = await get('http://localhost:3000/posts');
        console.log(`Total posts: ${allPosts.length}`);

        if (allPosts.length === 0) {
            console.log('No posts to test with.');
            return;
        }

        // 2. Pick an authorId from the first post
        const targetAuthorId = allPosts[0].authorId;
        console.log(`Filtering for authorId: ${targetAuthorId}`);

        // 3. Filter by that authorId
        const filteredPosts = await get(`http://localhost:3000/posts?authorId=${targetAuthorId}`);
        console.log(`Filtered posts count: ${filteredPosts.length}`);

        // 4. Verify
        const allMatch = filteredPosts.every(p => p.authorId === targetAuthorId);
        if (allMatch && filteredPosts.length > 0) {
            console.log('SUCCESS: All filtered posts match the authorId.');
        } else {
            console.error('FAILURE: Some posts do not match or no posts returned.');
            filteredPosts.forEach(p => console.log(`Post ID: ${p.id}, AuthorID: ${p.authorId}`));
        }

    } catch (err) {
        console.error('Error during verification:', err.message);
        console.log('Make sure the json-server is running on port 3000.');
    }
}

verify();
