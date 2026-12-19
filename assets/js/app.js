document.getElementById('year').textContent =
  new Date().getFullYear();

const packages = [
  ['Free', '$0'],
  ['Bronze', '$30'],
  ['Silver VIP', '$50'],
  ['Golden', '$100'],
  ['Platinum', '$250'],
  ['Diamond', '$500'],
  ['Diamond Star', '$1,500']
];

const packageList = document.getElementById('package-list');

if (packageList) {
  packageList.innerHTML = packages.map(p => `
    <article>
      <h3>${p[0]}</h3>
      <p>${p[1]}</p>
      <p>Contact the team for package details.</p>
    </article>
  `).join('');
}
