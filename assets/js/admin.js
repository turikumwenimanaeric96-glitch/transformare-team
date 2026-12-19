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

if (error || !data || !['admin', 'super_admin'].includes(data.role)) {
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

// LOAD MEMBERS
async function loadMembers() {
const allowed = await checkAdmin();
if (!allowed) return;

const message = document.getElementById('message');
const members = document.getElementById('members');

message.textContent = 'Loading members...';

const { data, error } = await sb
.from('profiles')
.select('full_name, email, status, role')
.order('full_name');

if (error) {
message.textContent = error.message;
return;
}

members.innerHTML = (data || []).map(member => "<tr> <td>${member.full_name || 'N/A'}</td> <td>${member.email || 'N/A'}</td> <td>${member.status || 'N/A'}</td> <td>${member.role || 'member'}</td> </tr>").join('');

message.textContent = "${data.length} members found.";
}

// BUTTON EVENTS
document.getElementById('load-members')
.addEventListener('click', loadMembers);

// INITIAL ACCESS CHECK
checkAdmin();
