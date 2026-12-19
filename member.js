async function init() {
const message = document.getElementById('message');

try {
// CHECK LOGIN
const { data: { user }, error: authError } =
await sb.auth.getUser();

if (authError || !user) {
  location.href = 'login.html';
  return;
}

message.textContent = 'Loading your dashboard...';

// LOAD MEMBER PROFILE
const { data: profile, error: profileError } = await sb
  .from('profiles')
  .select('*')
  .eq('id', user.id)
  .single();

if (profileError) throw profileError;

document.getElementById('member-name').textContent =
  profile.full_name || user.email;

document.getElementById('member-status').textContent =
  profile.status || 'Pending';

document.getElementById('member-id').textContent =
  profile.id;

document.getElementById('referral-code').textContent =
  profile.referral_code || 'Not assigned';

document.getElementById('profile-info').textContent =
  `${profile.email || user.email} · ${profile.country || ''} · ${profile.phone || ''}`;

// LOAD ACTIVE PACKAGES
const { data: packages, error: packageError } = await sb
  .from('packages')
  .select('name, price_usd')
  .eq('is_active', true)
  .order('sort_order');

if (packageError) throw packageError;

const packageList = document.getElementById('package-list');
packageList.replaceChildren();

(packages || []).forEach(pkg => {
  const card = document.createElement('article');
  card.className = 'panel';

  const title = document.createElement('h3');
  title.textContent = pkg.name;

  const price = document.createElement('p');
  price.textContent = `$${Number(pkg.price_usd).toFixed(2)} USD`;

  card.append(title, price);
  packageList.appendChild(card);
});

// LOAD PUBLISHED COURSES
const { data: courses, error: courseError } = await sb
  .from('courses')
  .select('id, title, description, category')
  .eq('is_published', true)
  .order('created_at', { ascending: false });

if (courseError) throw courseError;

const courseList = document.getElementById('courses');
courseList.replaceChildren();

if (!courses || courses.length === 0) {
  courseList.textContent =
    'No courses are available yet. Please check again later.';
} else {
  courses.forEach(course => {
    const card = document.createElement('article');
    card.className = 'panel';

    const title = document.createElement('h3');
    title.textContent = course.title;

    const category = document.createElement('p');
    category.textContent = course.category || 'General';

    const description = document.createElement('p');
    description.textContent =
      course.description || 'Course description coming soon.';

    card.append(title, category, description);
    courseList.appendChild(card);
  });
}

message.textContent = 'Dashboard loaded successfully.';

} catch (error) {
message.textContent =
'Unable to load dashboard: ' + error.message;
}
}

// LOGOUT
document.getElementById('logout').onclick = async () => {
await sb.auth.signOut();
location.href = 'index.html';
};

// START DASHBOARD
init();
