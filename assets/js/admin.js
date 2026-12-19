async function checkAdmin() {
  const { data: { user } } = await sb.auth.getUser();

  if (!user) {
    location.href = 'login.html';
    return false;
  }

  const { data, error } = await sb
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (error || !data || !['admin', 'super_admin'].includes(data.role)) {
    document.getElementById('message').textContent =
      'Access denied. Admin permission required.';
    return false;
  }

  return true;
}

document.getElementById('logout').onclick = async () =>
