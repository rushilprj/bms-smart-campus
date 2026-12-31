-- BMS library and public staff. Run after the librarian enum migration.
begin;
create schema if not exists bms_private;
revoke all on schema bms_private from public, anon, authenticated;
create table if not exists bms_private.loans (
  id uuid primary key default gen_random_uuid(),
  reader_id uuid not null,
  reader_name text not null,
  reader_type text not null check (reader_type in ('student','faculty')),
  reader_code text not null,
  course text, semester integer, mobile text,
  title text not null check (length(btrim(title)) between 1 and 240),
  issued_at timestamptz not null default now(),
  due_date date,
  returned_at timestamptz,
  issued_by uuid not null, returned_by uuid,
  check (returned_at is null or returned_at >= issued_at)
);
create index if not exists loans_reader_time on bms_private.loans(reader_id, issued_at desc);
create index if not exists loans_open_due on bms_private.loans(due_date) where returned_at is null;
create table if not exists bms_private.sales (
  id uuid primary key default gen_random_uuid(), buyer text not null check(length(btrim(buyer)) between 1 and 140),
  mobile text not null check(mobile ~ '^[0-9]{10}$'),
  title text not null check(length(btrim(title)) between 1 and 240),
  quantity integer not null check(quantity > 0),
  price numeric(12,2) not null check(price > 0 and price <> 'NaN'::numeric),
  total numeric generated always as (price * quantity) stored,
  payment text not null check(payment in ('Cash','UPI')),
  sold_at timestamptz not null default now(), sold_by uuid not null
);
create table if not exists bms_private.librarians (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  qualification text, department text, photo_url text
);
create table if not exists bms_private.public_choices (
  kind text not null check(kind in ('faculty','librarian')), person_id uuid not null,
  display_order integer not null default 0 check(display_order >= 0),
  primary key(kind,person_id)
);
alter table public.cms_public_faculty add column if not exists qualification text;
alter table public.cms_public_faculty add column if not exists department text;
alter table public.cms_public_faculty add column if not exists is_visible boolean not null default true;
-- Keep any previous manual entries visible. Hidden entries stay private on the old API too.
alter table public.cms_public_faculty enable row level security;
drop policy if exists bms_visible_only on public.cms_public_faculty;
create policy bms_visible_only on public.cms_public_faculty as restrictive for select
  to anon,authenticated using (is_visible);
revoke all on all tables in schema bms_private from public,anon,authenticated;

create or replace view bms_private.readers as
 select s.user_id as id, 'student'::text as reader_type,
   coalesce(nullif(s.full_name,''),s.student_name) as reader_name,
   concat_ws(' · ', coalesce(s.student_id,s.application_id),case when nullif(s.roll_number,'') is not null then 'Roll '||s.roll_number end) as reader_code,
   c.code as course, s.current_semester::integer as semester, s.mobile_number as mobile
 from public.students s join public.profiles p on p.id=s.user_id and p.role='student' and p.is_active
 left join public.courses c on c.id=s.course_id where s.status='active'
 union all
 select f.user_id, 'faculty', coalesce(nullif(f.full_name,''),concat_ws(' ',f.first_name,f.surname)),
    f.username, null, null, f.mobile_number
 from public.faculty f join public.profiles p on p.id=f.user_id and p.role='faculty' and p.is_active
 where f.status='active';

-- Live projection. A linked account is opt-in and private columns are never projected.
create or replace view bms_private.directory as
 select 'manual'::text as kind, m.id, m.full_name, m.designation, m.photo_url,
        m.qualification,m.department,m.display_order,m.is_visible
 from public.cms_public_faculty m
 union all
 select 'faculty',f.id,coalesce(nullif(f.full_name,''),concat_ws(' ',f.first_name,f.surname)),
        coalesce(nullif(f.designation,''),'Faculty'), f.profile_photo_url, f.qualification,f.department,
        coalesce(c.display_order,0),c.person_id is not null
 from public.faculty f join public.profiles p on p.id=f.user_id and p.is_active and p.role='faculty'
 left join bms_private.public_choices c on c.kind='faculty' and c.person_id=f.id where f.status='active'
 union all
 select 'librarian',p.id,p.full_name,'Librarian',l.photo_url,l.qualification,l.department,
        coalesce(c.display_order,0),c.person_id is not null
 from public.profiles p join bms_private.librarians l on l.user_id=p.id
 left join bms_private.public_choices c on c.kind='librarian' and c.person_id=p.id
 where p.role='librarian' and p.is_active;
revoke all on all tables in schema bms_private from public,anon,authenticated;

create or replace function public.bms_public_staff()
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
   'full_name',d.full_name,'designation',d.designation,'qualification',d.qualification,
   'department',d.department,'photo_url',d.photo_url,'display_order',d.display_order)
   order by d.display_order, d.full_name, d.id),'[]'::jsonb)
 from bms_private.directory d where d.is_visible
$$;
revoke execute on function public.bms_public_staff() from public;
grant execute on function public.bms_public_staff() to anon,authenticated;

-- Called only by the server after it creates a new Supabase Auth user for the HOD.
create or replace function public.bms_create_librarian(p_hod uuid,p_id uuid,p_name text,p_email text)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.profiles where id=p_hod and role='hod' and is_active)
   or not exists(select 1 from auth.users where id=p_id and lower(email)=lower(p_email)
                 and raw_app_meta_data->>'bms_account'='librarian')
   then raise exception 'Invalid account request'; end if;
 if exists(select 1 from public.faculty where user_id=p_id) or exists(select 1 from public.students where user_id=p_id)
   or exists(select 1 from public.profiles where id=p_id and role='hod')
   then raise exception 'This account is already in use'; end if;
 insert into public.profiles(id,role,full_name,email,is_active)
   values(p_id,'librarian',btrim(p_name),lower(p_email),true)
   on conflict (id) do update set role='librarian',full_name=excluded.full_name,email=excluded.email,is_active=true;
 insert into bms_private.librarians(user_id,department) values(p_id,'Library');
end $$;
revoke execute on function public.bms_create_librarian(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.bms_create_librarian(uuid,uuid,text,text) to service_role;

create or replace function public.bms_desk(action text,payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 actor_role text;
 reader record;
 item jsonb;
 key_id uuid;
 chosen text;
 pos integer;
 n integer;
 today date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 select role::text into actor_role from public.profiles where id=actor and is_active;
 if actor_role is null then raise exception 'Sign in with an active account.'; end if;
 if action='mine' and actor_role in ('student','faculty') then
   return (select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'title',l.title,
        'issued_at',l.issued_at,'due_date',l.due_date,'returned_at',l.returned_at)
        order by l.issued_at desc,l.id),'[]'::jsonb)
        from bms_private.loans l where l.reader_id=actor);
 end if;
 if actor_role='hod' then
   if action='directory' then
     return (select coalesce(jsonb_agg(to_jsonb(d) order by d.display_order,d.full_name,d.id),'[]'::jsonb)
             from bms_private.directory d);
   elsif action='librarians' then
     return (select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'full_name',p.full_name,'email',p.email)
             order by p.full_name),'[]'::jsonb) from public.profiles p join bms_private.librarians l
             on l.user_id=p.id where p.role='librarian' and p.is_active);
   elsif action in ('visibility','save_manual','remove_manual') then
     key_id:=(payload->>'id')::uuid;
     chosen:=payload->>'kind';
     pos:=coalesce((payload->>'display_order')::integer,0);
     if pos < 0 then raise exception 'Choose a non-negative display order.'; end if;
     if action='save_manual' then
       if coalesce(btrim(payload->>'full_name'),'')='' or coalesce(btrim(payload->>'designation'),'')=''
         then raise exception 'Name and designation are required.'; end if;
       if key_id is null then
         insert into public.cms_public_faculty(full_name,designation,qualification,department,photo_url,display_order,is_visible)
           values(btrim(payload->>'full_name'),btrim(payload->>'designation'),payload->>'qualification',payload->>'department',
                  payload->>'photo_url',pos,coalesce((payload->>'is_visible')::boolean,false));
       else
         update public.cms_public_faculty set full_name=btrim(payload->>'full_name'),designation=btrim(payload->>'designation'),
           qualification=payload->>'qualification',department=payload->>'department',photo_url=payload->>'photo_url',
           display_order=pos,is_visible=coalesce((payload->>'is_visible')::boolean,false),updated_at=now() where id=key_id;
         if not found then raise exception 'Website entry no longer exists.'; end if;
       end if;
     elsif action='remove_manual' then
       delete from public.cms_public_faculty where id=key_id;
       if not found then raise exception 'Website entry no longer exists.'; end if;
     elsif chosen='manual' then
       update public.cms_public_faculty set is_visible=(payload->>'is_visible')::boolean,display_order=pos,updated_at=now() where id=key_id;
       if not found then raise exception 'Website entry no longer exists.'; end if;
     elsif chosen in ('faculty','librarian') then
       if (payload->>'is_visible')::boolean then
         if not exists(select 1 from bms_private.directory where id=key_id and kind=chosen)
           then raise exception 'Choose an active staff member.'; end if;
         insert into bms_private.public_choices(kind,person_id,display_order) values(chosen,key_id,pos)
           on conflict(kind,person_id) do update set display_order=excluded.display_order;
       else
         delete from bms_private.public_choices where kind=chosen and person_id=key_id;
       end if;
     else raise exception 'Choose a staff profile.'; end if;
     return '{"ok":true}';
   end if;
 elsif actor_role='librarian' and exists(select 1 from bms_private.librarians where user_id=actor) then
   if action='profile' then
     return (select to_jsonb(d) from bms_private.directory d where d.kind='librarian' and d.id=actor);
   elsif action='save_profile' then
     update bms_private.librarians set qualification=payload->>'qualification',department=payload->>'department',
       photo_url=payload->>'photo_url' where user_id=actor;
     return '{"ok":true}';
   end if;
 else raise exception 'Library staff access required.'; end if;
 if action='desk' then
   return jsonb_build_object('readers',(select coalesce(jsonb_agg(to_jsonb(r) order by r.reader_name),'[]'::jsonb)
       from bms_private.readers r),
     'loans',(select coalesce(jsonb_agg(to_jsonb(l) order by l.issued_at desc,l.id),'[]'::jsonb) from bms_private.loans l),
     'sales',(select coalesce(jsonb_agg(to_jsonb(s) order by s.sold_at desc,s.id),'[]'::jsonb) from bms_private.sales s));
 elsif action='issue' then
   select * into reader from bms_private.readers r where r.id=(payload->>'reader_id')::uuid;
   if not found then raise exception 'Select an active student or faculty member.'; end if;
   if jsonb_typeof(payload->'books') is distinct from 'array' or jsonb_array_length(payload->'books')=0
     then raise exception 'Enter a book title.'; end if;
   for item in select value from jsonb_array_elements(payload->'books') loop
     if nullif(item->>'due_date','')::date < today then raise exception 'Due date cannot be in the past.'; end if;
     insert into bms_private.loans(reader_id,reader_type,reader_name,reader_code,course,semester,mobile,title,due_date,issued_by)
       values(reader.id,reader.reader_type,reader.reader_name,reader.reader_code,reader.course,reader.semester,
              reader.mobile,btrim(item->>'title'),nullif(item->>'due_date','')::date,actor);
   end loop;
   return jsonb_build_object('issued',jsonb_array_length(payload->'books'));
 elsif action='return' then
   update bms_private.loans set returned_at=clock_timestamp(),returned_by=actor
     where id=(payload->>'id')::uuid and returned_at is null;
   get diagnostics n=row_count;
   if n<>1 then raise exception 'Entry unavailable or already returned. Refresh the register.'; end if;
   return '{"ok":true}';
 elsif action='sale' then
   if (payload->>'price') !~ '^[0-9]+([.][0-9]{1,2})?$' then raise exception 'Enter the price in rupees and paise.'; end if;
   insert into bms_private.sales(buyer,mobile,title,quantity,price,payment,sold_by)
    values(btrim(payload->>'buyer'),payload->>'mobile',btrim(payload->>'title'),
           (payload->>'quantity')::int,(payload->>'price')::numeric,payload->>'payment',actor);
   return '{"ok":true}';
 end if;
 raise exception 'This action is unavailable for your account.';
end $$;
revoke execute on function public.bms_desk(text,jsonb) from public,anon;
grant execute on function public.bms_desk(text,jsonb) to authenticated;

-- A librarian can upload a new profile photograph, never overwrite an existing object here.
drop policy if exists bms_librarian_photo_insert on storage.objects;
create policy bms_librarian_photo_insert on storage.objects for insert to authenticated
  with check (
    bucket_id='faculty-photos'
    and name ~* '^librarians/[a-z0-9-]+[.](jpe?g|png|webp)$'
    and exists(select 1 from public.profiles p
               where p.id=auth.uid() and p.is_active and p.role='librarian')
  );
notify pgrst,'reload schema';
commit;
