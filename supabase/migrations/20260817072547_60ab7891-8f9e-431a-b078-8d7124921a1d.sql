create type public.app_role as enum ('admin', 'editor');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_editor(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','editor'))
$$;

create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());
create policy "Admins manage roles" on public.user_roles
  for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create table public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  seo_title text,
  seo_description text,
  hero_eyebrow text,
  hero_title text,
  hero_lead text,
  sections jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.cms_programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short text not null default '',
  body text[] not null default '{}',
  serves text not null default '',
  activities text[] not null default '{}',
  skills text[] not null default '{}',
  image_url text,
  image_alt text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.cms_news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  published_at date not null default current_date,
  category text not null default 'News',
  summary text not null default '',
  body text[] not null default '{}',
  image_url text,
  image_alt text not null default '',
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.cms_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  event_date date,
  recurrence text,
  category text not null default 'Event',
  description text not null default '',
  image_url text,
  image_alt text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.cms_stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text[] not null default '{}',
  image_url text,
  image_alt text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.cms_gallery (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  image_url text,
  alt text not null default '',
  caption text not null default '',
  category text not null default 'Learning',
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

grant select on public.cms_pages to anon;
grant select, insert, update, delete on public.cms_pages to authenticated;
grant all on public.cms_pages to service_role;
alter table public.cms_pages enable row level security;
create policy "Public can read published cms_pages" on public.cms_pages for select to anon, authenticated using (published = true);
create policy "Editors read all cms_pages" on public.cms_pages for select to authenticated using (public.is_editor(auth.uid()));
create policy "Editors insert cms_pages" on public.cms_pages for insert to authenticated with check (public.is_editor(auth.uid()));
create policy "Editors update cms_pages" on public.cms_pages for update to authenticated using (public.is_editor(auth.uid())) with check (public.is_editor(auth.uid()));
create policy "Editors delete cms_pages" on public.cms_pages for delete to authenticated using (public.is_editor(auth.uid()));
create trigger cms_pages_updated_at before update on public.cms_pages for each row execute function public.set_updated_at();

grant select on public.cms_programs to anon;
grant select, insert, update, delete on public.cms_programs to authenticated;
grant all on public.cms_programs to service_role;
alter table public.cms_programs enable row level security;
create policy "Public can read published cms_programs" on public.cms_programs for select to anon, authenticated using (published = true);
create policy "Editors read all cms_programs" on public.cms_programs for select to authenticated using (public.is_editor(auth.uid()));
create policy "Editors insert cms_programs" on public.cms_programs for insert to authenticated with check (public.is_editor(auth.uid()));
create policy "Editors update cms_programs" on public.cms_programs for update to authenticated using (public.is_editor(auth.uid())) with check (public.is_editor(auth.uid()));
create policy "Editors delete cms_programs" on public.cms_programs for delete to authenticated using (public.is_editor(auth.uid()));
create trigger cms_programs_updated_at before update on public.cms_programs for each row execute function public.set_updated_at();

grant select on public.cms_news to anon;
grant select, insert, update, delete on public.cms_news to authenticated;
grant all on public.cms_news to service_role;
alter table public.cms_news enable row level security;
create policy "Public can read published cms_news" on public.cms_news for select to anon, authenticated using (published = true);
create policy "Editors read all cms_news" on public.cms_news for select to authenticated using (public.is_editor(auth.uid()));
create policy "Editors insert cms_news" on public.cms_news for insert to authenticated with check (public.is_editor(auth.uid()));
create policy "Editors update cms_news" on public.cms_news for update to authenticated using (public.is_editor(auth.uid())) with check (public.is_editor(auth.uid()));
create policy "Editors delete cms_news" on public.cms_news for delete to authenticated using (public.is_editor(auth.uid()));
create trigger cms_news_updated_at before update on public.cms_news for each row execute function public.set_updated_at();

grant select on public.cms_events to anon;
grant select, insert, update, delete on public.cms_events to authenticated;
grant all on public.cms_events to service_role;
alter table public.cms_events enable row level security;
create policy "Public can read published cms_events" on public.cms_events for select to anon, authenticated using (published = true);
create policy "Editors read all cms_events" on public.cms_events for select to authenticated using (public.is_editor(auth.uid()));
create policy "Editors insert cms_events" on public.cms_events for insert to authenticated with check (public.is_editor(auth.uid()));
create policy "Editors update cms_events" on public.cms_events for update to authenticated using (public.is_editor(auth.uid())) with check (public.is_editor(auth.uid()));
create policy "Editors delete cms_events" on public.cms_events for delete to authenticated using (public.is_editor(auth.uid()));
create trigger cms_events_updated_at before update on public.cms_events for each row execute function public.set_updated_at();

grant select on public.cms_stories to anon;
grant select, insert, update, delete on public.cms_stories to authenticated;
grant all on public.cms_stories to service_role;
alter table public.cms_stories enable row level security;
create policy "Public can read published cms_stories" on public.cms_stories for select to anon, authenticated using (published = true);
create policy "Editors read all cms_stories" on public.cms_stories for select to authenticated using (public.is_editor(auth.uid()));
create policy "Editors insert cms_stories" on public.cms_stories for insert to authenticated with check (public.is_editor(auth.uid()));
create policy "Editors update cms_stories" on public.cms_stories for update to authenticated using (public.is_editor(auth.uid())) with check (public.is_editor(auth.uid()));
create policy "Editors delete cms_stories" on public.cms_stories for delete to authenticated using (public.is_editor(auth.uid()));
create trigger cms_stories_updated_at before update on public.cms_stories for each row execute function public.set_updated_at();

grant select on public.cms_gallery to anon;
grant select, insert, update, delete on public.cms_gallery to authenticated;
grant all on public.cms_gallery to service_role;
alter table public.cms_gallery enable row level security;
create policy "Public can read published cms_gallery" on public.cms_gallery for select to anon, authenticated using (published = true);
create policy "Editors read all cms_gallery" on public.cms_gallery for select to authenticated using (public.is_editor(auth.uid()));
create policy "Editors insert cms_gallery" on public.cms_gallery for insert to authenticated with check (public.is_editor(auth.uid()));
create policy "Editors update cms_gallery" on public.cms_gallery for update to authenticated using (public.is_editor(auth.uid())) with check (public.is_editor(auth.uid()));
create policy "Editors delete cms_gallery" on public.cms_gallery for delete to authenticated using (public.is_editor(auth.uid()));
create trigger cms_gallery_updated_at before update on public.cms_gallery for each row execute function public.set_updated_at();

create policy "Editors read cms media" on storage.objects for select to authenticated using (bucket_id = 'cms-media' and public.is_editor(auth.uid()));
create policy "Editors upload cms media" on storage.objects for insert to authenticated with check (bucket_id = 'cms-media' and public.is_editor(auth.uid()));
create policy "Editors update cms media" on storage.objects for update to authenticated using (bucket_id = 'cms-media' and public.is_editor(auth.uid()));
create policy "Editors delete cms media" on storage.objects for delete to authenticated using (bucket_id = 'cms-media' and public.is_editor(auth.uid()));

insert into public.cms_pages (slug,title,seo_title,seo_description,hero_eyebrow,hero_title,hero_lead) values
('home','Home','Annie Besant School | Ability, Opportunity, Independence','Special education, residential care, vocational training and music for children and young people with intellectual disabilities in Narmadapuram, Madhya Pradesh.','Since 2002','Ability first. Always.','Special education, residential care, vocational skills and music in Narmadapuram, Madhya Pradesh.'),
('programs','Programs','Programs | Special Education, Residential Care & Vocational Training','Our programs: special education, Samarth Vihar residential facility, rehabilitation and awareness, vocational and work skills, Sangeet Academy and educator development.','Programs','What we run, and who each program is for.','Every program listed here is one the organisation actually operates in Narmadapuram.'),
('news','News','News & Announcements | Annie Besant School','Announcements, admissions information, project updates and organisational news from Dr. Annie Besant Special (ID) School, Narmadapuram.','News','Announcements and updates','Admissions information, project news and organisational updates.'),
('stories','Stories','Stories | Annie Besant School, Narmadapuram','Real accounts from the organisation''s own record: the first four enrolments, the handloom project, and temple flowers turned into work.','Stories','Starting point, journey, skills, confidence, participation.','We publish only accounts the organisation has already made public.'),
('gallery','Gallery','Gallery | Annie Besant School','Photographs of learning, skill development, vocational work and the campus at Dr. Annie Besant Special (ID) School.','Gallery','Learning, work and campus life','Photographs published by the organisation.'),
('events','Events','Events | Annie Besant School','Examinations, cultural programmes and community awareness camps run by Dr. Annie Besant Special (ID) School.','Events','What happens through the year','Examinations, performances and community camps.'),
('about','About','About | Dr. Annie Besant Special (ID) School','A registered non-profit in Narmadapuram working for education, rehabilitation and skill development of children with intellectual disabilities since 2002.','About us','Ability. Opportunity. Independence.','A registered, non-profit voluntary organisation working in Narmadapuram since 2002.');

insert into public.cms_programs (slug,title,short,body,serves,activities,skills,image_alt,sort_order,published) values ('special-education','Special Education','Individual, needs-based teaching for children with intellectual disabilities, delivered by trained special educators.',ARRAY['The special school was established in 2002 and registered with the Department of Social Justice in 2003. It works primarily with children from lower-income families and weaker sections of society in and around Narmadapuram.','Teaching is delivered by a regular staff team that includes special educators, a music teacher, a drawing teacher and a vocal therapist, supported by administrative and transport staff.','The school has a sanctioned intake of 75 learners (50 day scholars and 25 residential). Most learners live nearby and travel each day in a modified school van operated by the organisation.']::text[],'Children and young people with intellectual and developmental disabilities.',ARRAY['Classroom teaching by trained special educators','Music and drawing instruction','Vocal therapy','Daily transport by a modified school van']::text[],ARRAY['Communication','Pre-academic and functional learning','Self-care','Social participation']::text[],'A special-education classroom with low wooden tables, picture cards, blocks and an abacus',0,true);
insert into public.cms_programs (slug,title,short,body,serves,activities,skills,image_alt,sort_order,published) values ('residential-care','Residential Facility — Samarth (Vikalp) Vihar','A residential and day-boarding facility with round-the-clock care, the only one of its kind in the district.',ARRAY['Samarth (Vikalp) Vihar was started alongside the special school and is described by the organisation as the only residential institution with boarding facilities for children with intellectual disabilities in Hoshangabad (Narmadapuram), Madhya Pradesh.','It has a capacity of 25 residents, drawn from weaker sections of society. During the day, residents take part in physiotherapy, skill development and small handicraft work.','A dedicated cook, a warden who is a qualified special educator, and a guard look after residents'' needs around the clock.']::text[],'Residential learners with intellectual disability or developmental disorders.',ARRAY['Physiotherapy','Skill development sessions','Small handicraft work','24-hour supervised care']::text[],ARRAY['Daily living','Self-care','Routine and independence','Peer interaction']::text[],'The organisation''s single-storey campus building with a ramped, accessible entrance and courtyard',1,true);
insert into public.cms_programs (slug,title,short,body,serves,activities,skills,image_alt,sort_order,published) values ('rehabilitation-and-awareness','Rehabilitation, Health & Awareness','Door-to-door surveys, awareness camps and regular health and psychiatric evaluation for learners and families.',ARRAY['Since 2001 the organisation has carried out door-to-door surveys in interior villages every year to identify children who would otherwise remain unidentified and unsupported.','It spreads awareness among local communities, organises information camps, and arranges regular health and psychiatric evaluation for learners and their parents.','The organisation also assists families with Niramaya insurance enrolment.']::text[],'Families and communities across Narmadapuram district.',ARRAY['Annual door-to-door village surveys','Community awareness and information camps','Regular health and psychiatric evaluation','Assistance with Niramaya insurance']::text[],ARRAY['Family capability','Early identification','Community inclusion']::text[],'Hands sorting marigold and rose petals collected from temples into a steel tray',2,true);
insert into public.cms_programs (slug,title,short,body,serves,activities,skills,image_alt,sort_order,published) values ('vocational-training','Vocational & Work Skills','Real, marketable work: handloom weaving from waste cloth, incense sticks, holi colours, candles, paper bags and festive products.',ARRAY['Vocational training is a core part of the organisation''s work. Learners and self-help groups produce goods that are genuinely sold, so training leads to earning rather than to exercises alone.','In association with the Trash for Cash Society, Faridabad, founded by Dr. Madhumita Puri, learners make incense sticks and holi colours from flowers collected from temples in Hoshangabad. The flowers are collected before they are put into the river, which also helps keep the Narmada clean.','A handloom machine installed in 2015 turns waste and old clothing — saris, kurtis, bedsheets — into usable articles such as bedsheets, mats, table tops and covers. The project was inaugurated by the Commissioner of Hoshangabad.','Other projects include paper bags, bamboo handicraft, rakhis, Diwali diyas, artistic candles, greeting cards and calendars, sold at stalls. Marketing and business development support has come through an association with ARUNIM since 2009.']::text[],'Older learners, young adults and local self-help groups.',ARRAY['Handloom weaving from waste cloth','Temple flower collection, cutting and drying','Incense stick and holi colour making','Candle, rakhi, diya, greeting card and calendar making','Paper bags and bamboo handicraft','Stall sales and product marketing']::text[],ARRAY['Motor skills','Work routine','Product quality','Workplace readiness','Earning and contribution']::text[],'Hands weaving strips of recycled sari fabric into a colourful rug on a wooden handloom',3,true);
insert into public.cms_programs (slug,title,short,body,serves,activities,skills,image_alt,sort_order,published) values ('sangeet-academy','Dr. Annie Besant Sangeet Academy','Music training in classical singing, tabla, guitar and harmonium — open to learners with and without disabilities.',ARRAY['The Sangeet Academy was established in 2000 with affiliation from Prayag Sangeet Samiti, Allahabad. Students from nearby localities learn classical singing and instruments including tabla, guitar and harmonium.','Classes run all year, and written and practical examinations are conducted each December through Prayag Sangeet Samiti.','Many musical and cultural programmes have been held, giving students a platform to perform in front of a live audience.']::text[],'Learners with and without disabilities from surrounding localities.',ARRAY['Classical vocal training','Tabla, guitar and harmonium','Annual examinations','Public performances']::text[],ARRAY['Confidence','Concentration','Performance','Creative expression']::text[],'A tabla pair and harmonium in a simple music classroom with warm afternoon light',4,true);
insert into public.cms_programs (slug,title,short,body,serves,activities,skills,image_alt,sort_order,published) values ('teacher-training','Educator Development','A foundation course in special education, run since 2005 in affiliation with Bhoj (Open) University.',ARRAY['Since 2005 the organisation has run the FC SE-DE foundation course in special education in affiliation with Bhoj Open University, building the pool of trained educators available in the region.']::text[],'Aspiring and practising special educators.',ARRAY['Foundation course in special education (FC SE-DE)']::text[],ARRAY['Professional special-education practice']::text[],'Handmade products including paper bags, bamboo baskets, diyas, rakhis and candles on a display table',5,true);
insert into public.cms_news (slug,title,published_at,category,summary,body,published) values ('enrolments-2026-27','New enrolments for 2026–27 open from 1 February 2026','2025-06-18'::date,'Admissions','Families can apply for the 2026–27 year from 1 February 2026. Here are the documents to keep ready, and who to call for help.',ARRAY['Enrolment for the 2026–27 year opens on 1 February 2026. Families are asked to keep the following documents ready when they enquire:','UDID card number along with the disability certificate; residence certificate and Aadhaar card; one passport-size photograph of the applicant; ration card including Samagra ID; bank passbook details; and a contact mobile number.','For assistance with Niramaya insurance enrolment, families can call +91 88172 36834.','If any document is difficult to obtain, please contact the office before the deadline rather than delaying the enquiry — the team can advise on what is possible.']::text[],true);
insert into public.cms_news (slug,title,published_at,category,summary,body,published) values ('registered-beneficiary-list','List of registered beneficiaries published','2025-06-18'::date,'Transparency','The organisation has published its list of registered beneficiaries at the school office as part of its record-keeping.',ARRAY['The organisation maintains and publishes a list of beneficiaries registered with the institution.','To protect the privacy of learners and their families, personal details are not reproduced on this website. Families and authorised officials can view the register at the school office.']::text[],true);
insert into public.cms_news (slug,title,published_at,category,summary,body,published) values ('handloom-project-inaugurated','Handloom project inaugurated by the Commissioner of Hoshangabad','2015-01-01'::date,'Projects','A handloom machine was installed to create usable articles from waste cloth, opening a new vocational training route.',ARRAY['The organisation invested in a handloom handicraft machine to create usable articles — bedsheets, mats, table tops and covers — from waste and old clothing material.','The project was inaugurated by the Commissioner of Hoshangabad in the presence of many invited guests, and was welcomed as a route to skill development and earning for people with disabilities.']::text[],true);
insert into public.cms_stories (slug,title,summary,body,image_alt,sort_order,published) values ('first-four-enrolments','The four families who changed what was possible','In 2002 the special school opened with four learners. Their parents refused to let disability keep their children out of education.',ARRAY['When the special school began in 2002, the hardest part was not teaching. It was finding children at all — many families in the surrounding villages had never been told that education was an option.','The first learners to enrol were Ruchita Bareley, Roshni Sharma, Priyanka Parey and Sheelu Sarathe. As the organisation records it, their parents “gave a good jerk to the society” by refusing to hide their children''s disability and seeking admission openly.','That decision set the pattern for everything that followed: annual door-to-door surveys from 2001 onwards, awareness camps, and a school that grew from four learners to a sanctioned intake of 75.']::text[],'A special-education classroom set up with learning aids and picture cards',0,true);
insert into public.cms_stories (slug,title,summary,body,image_alt,sort_order,published) values ('handloom-from-waste-cloth','A handloom, a pile of old saris, and a first pay packet','The 2015 handloom project turns discarded clothing into bedsheets, mats and table covers — and turns training into earning.',ARRAY['Old saris, kurtis, bedsheets and loongis arrive as waste. On the handloom installed in 2015 they become bedsheets, mats, table tops and covers that people actually buy.','The project was inaugurated by the Commissioner of Hoshangabad in the presence of invited guests, and was designed from the start to do two things at once: give learners a marketable skill, and offer training to other people with disabilities who want to earn from it.','It is the clearest expression of how this organisation thinks about ability. Not “look what they cannot do”, but “look what they made, and look who is buying it”.']::text[],'Weaving recycled fabric strips into a rug on a wooden handloom',1,true);
insert into public.cms_stories (slug,title,summary,body,image_alt,sort_order,published) values ('flowers-from-the-narmada','Temple flowers that never reach the river','A partnership with Trash for Cash Society turns temple offerings into incense sticks and holi colours — work, income and a cleaner Narmada.',ARRAY['Flowers offered at temples in Hoshangabad were traditionally put into the river. Since 2014 they are collected first — cut, dried and turned into raw material.','Working with the Trash for Cash Society of Faridabad, founded by Dr. Madhumita Puri, learners make incense sticks and holi colours from that material, in association with AVACAYAM.','The organisation describes the benefit plainly: it generates earnings for the learners and the school, and it helps keep the River Narmada clean.']::text[],'Bundles of hand-rolled incense sticks drying beside trays of dried temple flower petals',2,true);
insert into public.cms_events (slug,title,event_date,recurrence,category,description,image_alt,sort_order,published) values ('sangeet-examinations','Sangeet Academy written & practical examinations',null,'Every December','Academy','Written and practical music examinations are conducted each December through Prayag Sangeet Samiti, Allahabad.','Tabla and harmonium in a music classroom',0,true);
insert into public.cms_events (slug,title,event_date,recurrence,category,description,image_alt,sort_order,published) values ('cultural-programmes','Musical and cultural programmes',null,'Through the year','Culture','Programmes that give learners a platform to perform in front of a live audience and build confidence.','Handmade products made by learners on a display table',1,true);
insert into public.cms_events (slug,title,event_date,recurrence,category,description,image_alt,sort_order,published) values ('awareness-camps','Community awareness & information camps',null,'Through the year','Community','Camps that spread awareness among local people and distribute information about intellectual disability, entitlements and support.','Sorting temple flowers collected for the incense project',2,true);
insert into public.cms_events (slug,title,event_date,recurrence,category,description,image_alt,sort_order,published) values ('festival-stalls','Festival product stalls',null,'Rakhi, Diwali & New Year','Vocational','Rakhis, diyas, candles, greeting cards and calendars made by learners are sold at stalls around the festival season.','Festive handmade products including diyas, rakhis and candles',3,true);
insert into public.cms_gallery (slug,alt,caption,category,sort_order,published) values ('handloom-weaving-from-waste-cloth','Weaving strips of recycled sari fabric into a rug on a wooden handloom','Handloom weaving from waste cloth — a project running since 2015','Vocational',0,true);
insert into public.cms_gallery (slug,alt,caption,category,sort_order,published) values ('incense-sticks-from-temple-flowers','Bundles of incense sticks drying beside trays of dried flower petals','Incense sticks made from temple flowers, with Trash for Cash Society','Vocational',1,true);
insert into public.cms_gallery (slug,alt,caption,category,sort_order,published) values ('temple-flowers-collected','Hands sorting marigold and rose petals into a steel tray','Temple flowers collected before they reach the Narmada','Skill Development',2,true);
insert into public.cms_gallery (slug,alt,caption,category,sort_order,published) values ('the-classroom','A special-education classroom with learning aids laid out on low tables','The classroom, set up for individual and small-group teaching','Learning',3,true);
insert into public.cms_gallery (slug,alt,caption,category,sort_order,published) values ('sangeet-academy','Tabla and harmonium in a music classroom','Dr. Annie Besant Sangeet Academy — classical vocal, tabla, guitar, harmonium','Learning',4,true);
insert into public.cms_gallery (slug,alt,caption,category,sort_order,published) values ('products-made-by-learners','Handmade paper bags, bamboo baskets, diyas, rakhis and candles','Products made by learners and sold at stalls','Vocational',5,true);
insert into public.cms_gallery (slug,alt,caption,category,sort_order,published) values ('samarth-parishar-campus','The campus building with a ramped accessible entrance and courtyard','“Samarth Parishar” — the campus on Malakhedi Road, Narmadapuram','Campus',6,true);