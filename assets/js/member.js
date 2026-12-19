async function init() {
  const { data: { user } } = await sb.auth.getUser();

  if (!user) {
    location.href = 'login.html';
    return;
  }

  const { data, error } = await sb
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    document.getElementById('message').textContent = error.message;
    return;
  }

  document.getElementById('member-name').textContent =
    data.full_name || user.email;

  document.getElementById('member-status').textContent = data.status;
  document.getElementById('member-id').textContent = data.id;
  document.getElementById('referral-code').textContent =
    data.referral_code || 'Not assigned';

  document.getElementById('profile-info').textContent =
    data.email + ' · ' + (data.country || '');

  const { data: packages } = await sb
    .from('packages')
    .select('name, price_usd')
    .eq('is_active', true);

  document.getElementById('package-list').innerHTML =
    (packages || []).map(p =>
      `<article><h3>${p.name}</h3><p>$${p.price_usd}</p></article>`
    ).join('');
}

document.getElementById('logout').onclick = async () => {
  await sb.auth.signOut();
  location.href = 'index.html';
};

init();
