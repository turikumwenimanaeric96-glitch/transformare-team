async function checkAdmin() {
const { data: { user }, error: authError } = await sb.auth.getUser();

if (authError || !user) {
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

document.getElementById('logout').onclick = async () => {
await sb.auth.signOut();
location.href = 'index.html';
};

async function loadMembers() {
const allowed = await checkAdmin();
if (!allowed) return;

const { data, error } = await sb
.from('profiles')
.select('full_name, email, role, status, created_at')
.order('created_at', { ascending: false });

if (error) {
document.getElementById('message').textContent = error.message;
return;
}

document.getElementById('members-list').innerHTML =
(data || []).map(member => "<article class="panel"> <h3>${member.full_name || 'No name'}</h3> <p>${member.email || ''}</p> <p>Role: ${member.role}</p> <p>Status: ${member.status}</p> </article>").join('');
}

document.getElementById('load-members')?.addEventListener('click', loadMembers);

checkAdmin();
