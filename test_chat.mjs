import http from 'http';

const BASE = 'http://localhost:5000';

// Helper: make a JSON POST/GET request
function request(method, path, body, token) {
    return new Promise((resolve, reject) => {
        const data = body ? JSON.stringify(body) : null;
        const options = {
            hostname: 'localhost',
            port: 5000,
            path,
            method,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
            },
        };
        const req = http.request(options, (res) => {
            let raw = '';
            res.on('data', (c) => raw += c);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
                catch { resolve({ status: res.statusCode, body: raw }); }
            });
        });
        req.on('error', reject);
        if (data) req.write(data);
        req.end();
    });
}

// Helper: streaming POST for SSE
function streamChat(token, messages) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ messages });
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/chat',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                'Content-Length': Buffer.byteLength(data),
            },
        };

        let fullText = '';
        const req = http.request(options, (res) => {
            console.log(`\n[/api/chat] HTTP Status: ${res.statusCode}`);
            if (res.statusCode !== 200) {
                let raw = '';
                res.on('data', c => raw += c);
                res.on('end', () => reject(new Error(`Non-200: ${raw}`)));
                return;
            }

            process.stdout.write('\n[AI Response streaming]: ');
            res.on('data', (chunk) => {
                const lines = chunk.toString().split('\n');
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const payload = line.slice(6);
                        if (payload === '[DONE]') return;
                        try {
                            const parsed = JSON.parse(payload);
                            if (parsed.text) {
                                process.stdout.write(parsed.text);
                                fullText += parsed.text;
                            }
                        } catch (_) {}
                    }
                }
            });
            res.on('end', () => resolve(fullText));
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

async function main() {
    console.log('=== Testing /api/chat endpoint ===\n');

    // Step 1: Register test user
    console.log('[1] Registering test user...');
    let token;
    const regRes = await request('POST', '/api/auth/register', {
        name: 'Chat Tester',
        email: 'chattester_v2@test.com',
        password: 'Test@1234',
        age: 28,
        gender: 'male',
        height: 175,
        weight: 72,
        activityLevel: 'moderate',
    });

    if (regRes.status === 201) {
        token = regRes.body.token;
        console.log('   ✅ Registered. Token acquired.');
    } else if (regRes.status === 400 && regRes.body.message?.includes('already exists')) {
        console.log('   User exists, logging in...');
        const loginRes = await request('POST', '/api/auth/login', {
            email: 'chattester_v2@test.com',
            password: 'Test@1234',
        });
        if (loginRes.status === 200) {
            token = loginRes.body.token;
            console.log('   ✅ Logged in. Token acquired.');
        } else {
            console.error('   ❌ Login failed:', loginRes.body);
            process.exit(1);
        }
    } else {
        console.error('   ❌ Registration failed:', regRes.body);
        process.exit(1);
    }

    // Step 2: Send a chat message
    console.log('\n[2] Sending test message to /api/chat...');
    console.log('    Message: "What should I eat with my remaining calories today?"');

    try {
        const fullReply = await streamChat(token, [
            { role: 'user', content: 'What should I eat with my remaining calories today?' }
        ]);
        console.log('\n\n✅ Chat endpoint is WORKING!');
        console.log(`   Total characters received: ${fullReply.length}`);
    } catch (err) {
        console.error('\n❌ Chat endpoint FAILED:', err.message);
        process.exit(1);
    }
}

main().catch(console.error);
