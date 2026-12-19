const msg = document.getElementById('message');

const loginForm = document.getElementById('login-form');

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
