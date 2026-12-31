-- Optional staging check after both migrations. Requires a sample HOD, student and faculty.
-- Run in the SQL editor on the staging copy. All sample writes are rolled back.
begin;
do $checks$
declare
 h uuid;
 s uuid;
 f uuid;
 marker text:='BMS test '||gen_random_uuid()::text;
 a uuid;
 b uuid;
 got jsonb;
 rejected boolean:=false;
begin
 select id into h from public.profiles where role='hod' and is_active limit 1;
 select id into s from bms_private.readers where reader_type='student' limit 1;
 select id into f from bms_private.readers where reader_type='faculty' limit 1;
 if h is null or s is null or f is null then raise exception 'Set up the three sample accounts first.'; end if;

 perform set_config('request.jwt.claim.sub',h::text,true);
 perform public.bms_desk('issue',jsonb_build_object('reader_id',s,'books',jsonb_build_array(
   jsonb_build_object('title',marker,'due_date',null),
   jsonb_build_object('title',marker,'due_date',(now() at time zone 'Asia/Kolkata')::date+1))));
 select id into strict a from bms_private.loans where reader_id=s and title=marker and due_date is null;
 select id into strict b from bms_private.loans where reader_id=s and title=marker and due_date is not null;
 perform public.bms_desk('return',jsonb_build_object('id',a));
 if (select returned_at is null from bms_private.loans where id=a)
    or (select returned_at is not null from bms_private.loans where id=b)
    then raise exception 'Individual return failed'; end if;
 begin
   perform public.bms_desk('return',jsonb_build_object('id',a));
 exception when raise_exception then rejected:=true;
 end;
 if not rejected then raise exception 'Duplicate return accepted'; end if;
 perform public.bms_desk('sale',jsonb_build_object('title',marker,'buyer','Test visitor',
   'mobile','0000000000','payment','UPI','quantity',3,'price','105.10'));
 if not exists(select 1 from bms_private.sales where title=marker and total=315.30)
   then raise exception 'Sale total failed'; end if;

 perform public.bms_desk('save_manual',jsonb_build_object('full_name',marker,'designation','Librarian','is_visible',true));
 if not public.bms_public_staff() @> jsonb_build_array(jsonb_build_object('full_name',marker))
   then raise exception 'Visible entry missing'; end if;
 perform public.bms_desk('visibility',jsonb_build_object('kind','manual','id',
   (select id from public.cms_public_faculty where full_name=marker),'is_visible',false));
 if public.bms_public_staff() @> jsonb_build_array(jsonb_build_object('full_name',marker))
   then raise exception 'Hidden entry still public'; end if;
 if exists(select 1 from jsonb_array_elements(public.bms_public_staff()) r
       where r.value ?| array['email','username','mobile','mobile_number','id','user_id'])
   then raise exception 'Unexpected public contact or account field'; end if;

 perform set_config('request.jwt.claim.sub',s::text,true);
 got:=public.bms_desk('mine');
 if not got @> jsonb_build_array(jsonb_build_object('id',a),jsonb_build_object('id',b))
   then raise exception 'Student history incomplete'; end if;
 rejected:=false;
 begin
   perform public.bms_desk('desk');
 exception when raise_exception then rejected:=true;
 end;
 if not rejected then raise exception 'Student received desk access'; end if;

 perform set_config('request.jwt.claim.sub',f::text,true);
 if public.bms_desk('mine') @> jsonb_build_array(jsonb_build_object('title',marker))
   then raise exception 'Faculty received student data'; end if;
 if has_function_privilege('anon','public.bms_desk(text,jsonb)','EXECUTE')
    or has_function_privilege('authenticated','public.bms_create_librarian(uuid,uuid,text,text)','EXECUTE')
    then raise exception 'Unexpected function permission'; end if;
 raise notice 'Library workflow checks passed. Rolling back samples.';
end;
$checks$;
rollback;
