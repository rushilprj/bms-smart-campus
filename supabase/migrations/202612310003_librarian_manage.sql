-- Librarian deactivate, reactivate, and safe delete support.
begin;

create or replace function public.bms_desk(action text, payload jsonb default '{}'::jsonb)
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
     return (select coalesce(jsonb_agg(jsonb_build_object(
               'id',p.id,'full_name',p.full_name,'email',p.email,'is_active',p.is_active)
             order by p.is_active desc, p.full_name),'[]'::jsonb)
             from public.profiles p
             where p.role='librarian');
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

create or replace function public.bms_manage_librarian(p_hod uuid, p_id uuid, p_action text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = p_hod and role = 'hod' and is_active) then
    raise exception 'HOD access required.';
  end if;
  if not exists (select 1 from public.profiles where id = p_id and role = 'librarian') then
    raise exception 'Librarian account not found.';
  end if;

  if p_action = 'deactivate' then
    update public.profiles set is_active = false where id = p_id;
    delete from bms_private.public_choices where kind = 'librarian' and person_id = p_id;
  elsif p_action = 'reactivate' then
    update public.profiles set is_active = true where id = p_id;
  elsif p_action = 'delete' then
    if exists (select 1 from bms_private.loans where issued_by = p_id or returned_by = p_id)
       or exists (select 1 from bms_private.sales where sold_by = p_id) then
      raise exception 'This librarian has library transaction history. Deactivate instead of deleting.';
    end if;
    delete from bms_private.public_choices where kind = 'librarian' and person_id = p_id;
    delete from bms_private.librarians where user_id = p_id;
    delete from public.profiles where id = p_id;
  else
    raise exception 'Invalid librarian action.';
  end if;
end $$;

revoke execute on function public.bms_manage_librarian(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.bms_manage_librarian(uuid, uuid, text) to service_role;

notify pgrst, 'reload schema';
commit;
