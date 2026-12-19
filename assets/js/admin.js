async function checkAdmin() {
  const message = document.getElementById('message');

  const { data: { user }, error: authError } =
    await sb.auth.getUser();

  if (authError || !user) {
    location.href = 'login.html';
    return false;
  }

  const { data, error } = await sb
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (error || !data ||
      !['admin', 'super_admin'].includes(data.role)) {
    message.textContent = 'Access denied. Admin permission required.';
    return false;
  }

  return true;
}

// LOGOUT
document.getElementById('logout').onclick = async () => {
  await sb.auth.signOut();
  location.href = 'index.html';
};

// DISPLAY TABLE MESSAGE
function showMessage(text) {
  document.getElementById('message').textContent = text;
}

// LOAD MEMBERS
async function loadMembers() {
  if (!await checkAdmin()) return;

  const tbody = document.getElementById('members');
  showMessage('Loading members...');

  const { data, error } = await sb
    .from('profiles')
    .select('full_name, email, status, role')
    .order('created_at', { ascending: false });

  if (error) {
    showMessage(error.message);
    return;
  }

  tbody.replaceChildren();

  data.forEach(member => {
    const row = document.createElement('tr');

    [
      member.full_name || 'N/A',
      member.email || 'N/A',
      member.status || 'N/A',
      member.role || 'member'
    ].forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    });

    tbody.appendChild(row);
  });

  showMessage(`${data.length} members found.`);
}

// LOAD PAYMENT REQUESTS
async function loadPayments() {
  if (!await checkAdmin()) return;

  const tbody = document.getElementById('payments');
  showMessage('Loading payment requests...');

  const { data: payments, error } = await sb
    .from('payment_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    showMessage(error.message);
    return;
  }

  const memberIds = [...new Set(payments.map(p => p.member_id))];
  const packageIds = [...new Set(payments.map(p => p.package_id))];

  let members = [];
  let packages = [];

  if (memberIds.length) {
    const result = await sb
      .from('profiles')
      .select('id, full_name, email')
      .in('id', memberIds);

    if (result.error) {
      showMessage(result.error.message);
      return;
    }

    members = result.data || [];
  }

  if (packageIds.length) {
    const result = await sb
      .from('packages')
      .select('id, name')
      .in('id', packageIds);

    if (result.error) {
      showMessage(result.error.message);
      return;
    }

    packages = result.data || [];
  }

  const memberMap = Object.fromEntries(
    members.map(m => [m.id, m])
  );

  const packageMap = Object.fromEntries(
    packages.map(p => [p.id, p])
  );

  tbody.replaceChildren();

  payments.forEach(payment => {
    const member = memberMap[payment.member_id] || {};
    const packageInfo = packageMap[payment.package_id] || {};

    const values = [
      member.full_name || member.email || 'Unknown',
      packageInfo.name || 'Unknown',
      `${payment.amount} USD`,
      payment.method,
      payment.status,
      payment.reference_text || 'N/A'
    ];

    const row = document.createElement('tr');

    values.forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value || 'N/A';
      row.appendChild(cell);
    });

    const proofCell = document.createElement('td');

    if (payment.proof_url) {
      const link = document.createElement('a');
      link.href = payment.proof_url;
      link.textContent = 'View proof';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      proofCell.appendChild(link);
    } else {
      proofCell.textContent = 'No proof';
    }

    row.appendChild(proofCell);

    const dateCell = document.createElement('td');
    dateCell.textContent =
      new Date(payment.created_at).toLocaleString();

    row.appendChild(dateCell);
    tbody.appendChild(row);
  });

  showMessage(`${payments.length} payment requests found.`);
}

// BUTTONS
document.getElementById('load-members')
  .addEventListener('click', loadMembers);

document.getElementById('load-payments')
  .addEventListener('click', loadPayments);

// INITIAL CHECK
checkAdmin();
