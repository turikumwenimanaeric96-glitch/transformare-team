# Transformare Team — starter application

## Included
- Public landing page, registration, login, member dashboard and restricted admin view.
- Supabase Auth integration and database schema.
- Starter package catalogue and course/announcement/event tables.
- Mobile-friendly design.

## Before using
1. In Supabase, open the **new empty project** with ref `anpvuhobhbosavnlowxfr`.
2. Open SQL Editor, paste `supabase/schema.sql`, and run it once. Do not run twice.
3. In Authentication settings, configure the Site URL and allowed redirect URLs for your deployed site.
4. Publish the website using a static host. The root folder is this project folder.
5. Register your own account. New accounts are `member` and `pending` by default.
6. To grant the first administrator, use Supabase SQL Editor while signed in as the project owner, replacing the email with the exact email you registered:

```sql
update public.profiles
set role = 'super_admin', status = 'active'
where email = 'YOUR_REGISTERED_EMAIL';
```

Never run this using an email you do not control. Do not promote other users unless authorized.

## Configuration
`assets/js/config.js` contains the Supabase project URL and publishable key supplied for this project. A publishable key is intended for browser use. Never put a `service_role` key, secret key, database password, or recovery code in this folder or in GitHub.

## Important limitations — do not treat as production complete
This is a functional starter, not a finished production business platform. It has not been connected to live payment gateways and does not automatically approve payments. The admin screen is read-only. Course creation/editing, quizzes, certificates, referrals accounting, payment review actions, and multi-language interface still need implementation and testing. Payment instructions are deliberately not prefilled. No package benefits or income claims have been invented.

The database policies are a baseline. Before accepting real members or payments, have the SQL reviewed and test access using separate member/admin accounts. In particular, the current lesson content model is basic and should be expanded before publishing paid training. The application has not been executed against your live Supabase project.

## Package prices currently listed
Free $0; Bronze $30; Silver VIP $50; Golden $100; Platinum $250; Diamond $500; Diamond Star $1,500. Confirm all prices and terms before publishing.

## Safety and transparency
No income, job, rank, or reward is guaranteed. A package purchase does not guarantee income. Explain all costs, refund rules, eligibility and terms before accepting payment.
