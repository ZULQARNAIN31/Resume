<?php
session_start();
// Redirect to dashboard if logged in, else show landing/login page
if (isset($_SESSION['user_id'])) {
    header('Location: dashboard.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ResumeForge — Build Your Future</title>
    <link rel="stylesheet" href="css/auth.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
    <div class="auth-container">
        <!-- Left Panel: Branding -->
        <div class="brand-panel">
            <div class="brand-logo">
                <span class="logo-icon">◈</span>
                <span class="logo-text">ResumeForge</span>
            </div>
            <div class="brand-content">
                <h1>Craft Resumes<br><em>That Get Noticed</em></h1>
                <p>Professional templates, live preview, and one-click export. Your dream job starts here.</p>
                <div class="feature-pills">
                    <span class="pill">✦ 3 Templates</span>
                    <span class="pill">✦ PDF Export</span>
                    <span class="pill">✦ Live Preview</span>
                    <span class="pill">✦ Drag & Drop</span>
                </div>
            </div>
            <div class="brand-decoration">
                <div class="deco-card deco-1">
                    <div class="deco-name">Sarah Chen</div>
                    <div class="deco-role">Senior Designer @ Google</div>
                </div>
                <div class="deco-card deco-2">
                    <div class="deco-name">Marcus Webb</div>
                    <div class="deco-role">Lead Engineer @ Stripe</div>
                </div>
                <div class="deco-card deco-3">
                    <div class="deco-name">Aisha Patel</div>
                    <div class="deco-role">Product Manager @ Meta</div>
                </div>
            </div>
        </div>

        <!-- Right Panel: Auth Forms -->
        <div class="form-panel">
            <div class="form-tabs">
                <button class="tab-btn active" onclick="switchTab('login')">Sign In</button>
                <button class="tab-btn" onclick="switchTab('signup')">Sign Up</button>
            </div>

            <!-- Login Form -->
            <div id="login-form" class="auth-form active">
                <h2>Welcome back</h2>
                <p class="form-subtitle">Sign in to your account to continue</p>
                <div id="login-error" class="error-msg" style="display:none;"></div>
                <div class="input-group">
                    <label>Email Address</label>
                    <input type="email" id="login-email" placeholder="you@example.com" autocomplete="email">
                </div>
                <div class="input-group">
                    <label>Password</label>
                    <input type="password" id="login-password" placeholder="••••••••" autocomplete="current-password">
                </div>
                <button class="submit-btn" onclick="handleLogin()">
                    <span>Sign In</span>
                    <span class="btn-arrow">→</span>
                </button>
                <p class="form-switch">Don't have an account? <a href="#" onclick="switchTab('signup')">Sign up free</a></p>
            </div>

            <!-- Signup Form -->
            <div id="signup-form" class="auth-form">
                <h2>Create account</h2>
                <p class="form-subtitle">Start building your perfect resume today</p>
                <div id="signup-error" class="error-msg" style="display:none;"></div>
                <div id="signup-success" class="success-msg" style="display:none;"></div>
                <div class="input-group">
                    <label>Full Name</label>
                    <input type="text" id="signup-name" placeholder="John Doe" autocomplete="name">
                </div>
                <div class="input-group">
                    <label>Email Address</label>
                    <input type="email" id="signup-email" placeholder="you@example.com" autocomplete="email">
                </div>
                <div class="input-group">
                    <label>Password</label>
                    <input type="password" id="signup-password" placeholder="Min. 6 characters" autocomplete="new-password">
                </div>
                <button class="submit-btn" onclick="handleSignup()">
                    <span>Create Account</span>
                    <span class="btn-arrow">→</span>
                </button>
                <p class="form-switch">Already have an account? <a href="#" onclick="switchTab('login')">Sign in</a></p>
            </div>
        </div>
    </div>

    <script>
        function switchTab(tab) {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            document.querySelector(`.tab-btn:${tab === 'login' ? 'first-child' : 'last-child'}`).classList.add('active');
            document.getElementById(`${tab}-form`).classList.add('active');
        }

        async function handleLogin() {
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            const errDiv = document.getElementById('login-error');
            errDiv.style.display = 'none';

            if (!email || !password) {
                errDiv.textContent = 'Please fill in all fields.';
                errDiv.style.display = 'block';
                return;
            }

            const btn = document.querySelector('#login-form .submit-btn');
            btn.disabled = true;
            btn.querySelector('span').textContent = 'Signing in...';

            const res = await fetch('api/auth.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({action: 'login', email, password})
            });
            const data = await res.json();
            btn.disabled = false;
            btn.querySelector('span').textContent = 'Sign In';

            if (data.success) {
                window.location.href = 'dashboard.php';
            } else {
                errDiv.textContent = data.message || 'Login failed.';
                errDiv.style.display = 'block';
            }
        }

        async function handleSignup() {
            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const password = document.getElementById('signup-password').value;
            const errDiv = document.getElementById('signup-error');
            const succDiv = document.getElementById('signup-success');
            errDiv.style.display = 'none';
            succDiv.style.display = 'none';

            if (!name || !email || !password) {
                errDiv.textContent = 'Please fill in all fields.';
                errDiv.style.display = 'block';
                return;
            }
            if (password.length < 6) {
                errDiv.textContent = 'Password must be at least 6 characters.';
                errDiv.style.display = 'block';
                return;
            }

            const btn = document.querySelector('#signup-form .submit-btn');
            btn.disabled = true;
            btn.querySelector('span').textContent = 'Creating...';

            const res = await fetch('api/auth.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({action: 'signup', name, email, password})
            });
            const data = await res.json();
            btn.disabled = false;
            btn.querySelector('span').textContent = 'Create Account';

            if (data.success) {
                succDiv.textContent = 'Account created! Redirecting...';
                succDiv.style.display = 'block';
                setTimeout(() => window.location.href = 'dashboard.php', 1200);
            } else {
                errDiv.textContent = data.message || 'Signup failed.';
                errDiv.style.display = 'block';
            }
        }

        // Allow Enter key submission
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const activeForm = document.querySelector('.auth-form.active');
                if (activeForm.id === 'login-form') handleLogin();
                else handleSignup();
            }
        });
    </script>
</body>
</html>
