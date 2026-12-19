const msg = document.getElementById('message');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

// LOGIN
if (loginForm) {
loginForm.addEventListener('submit', async (e) => {
e.preventDefault();
msg.textContent = 'Signing in...';

const form = new FormData(loginForm);

const { error } = await sb.auth.signInWithPassword({
  email: form.get('email'),
  password: form.get('password')
});

if (error) {
  msg.textContent = error.message;
  return;
}

location.href = 'dashboard.html';

});
}

// REGISTER
if (registerForm) {
registerForm.addEventListener('submit', async (e) => {
e.preventDefault();
msg.textContent = 'Creating account...';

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

if (error) {
  msg.textContent = error.message;
  return;
}

if (data.session) {
  location.href = 'dashboard.html';
} else {
  msg.textContent = 'Registration successful. Please check your email to confirm your account.';
}

});
}
