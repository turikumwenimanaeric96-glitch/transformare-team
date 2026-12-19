const msg = document.getElementById('message');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

// LOGIN
if (loginForm) {
loginForm.addEventListener('submit', async (e) => {
e.preventDefault();

msg.textContent = 'Signing in...';

try {
  if (!window.sb) {
    throw new Error('Supabase connection is not ready. Please refresh the page.');
  }

  const form = new FormData(loginForm);

  const { error } = await sb.auth.signInWithPassword({
    email: form.get('email'),
    password: form.get('password')
  });

  if (error) throw error;

  msg.textContent = 'Login successful. Redirecting...';
  window.location.href = 'dashboard.html';

} catch (error) {
  msg.textContent = error.message || 'Login failed. Please try again.';
}

});
}

// REGISTER
if (registerForm) {
registerForm.addEventListener('submit', async (e) => {
e.preventDefault();

msg.textContent = 'Creating account...';

try {
  if (!window.sb) {
    throw new Error('Supabase connection is not ready. Please refresh the page.');
  }

  const form = new FormData(registerForm);

  const { data, error } = await sb.auth.signUp({
    email: form.get('email'),
    password: form.get('password'),
    options: {
      data: {
        full_name: form.get('full_name'),
        phone: form.get('phone'),
        country: form.get('country'),
        referral_code: form.get('referral_code')
      }
    }
  });

  if (error) throw error;

  if (data.session) {
    msg.textContent = 'Registration successful. Redirecting...';
    window.location.href = 'dashboard.html';
  } else {
    msg.textContent = 'Registration successful. Please check your email to confirm your account.';
  }

} catch (error) {
  msg.textContent = error.message || 'Registration failed. Please try again.';
}

});
}