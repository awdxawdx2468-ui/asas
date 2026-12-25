-- أسس 1.9.51 (Google Play) — جمع إيميل Gmail لمختبري المتجر (مؤقت). إضافة فقط، لا يغيّر أي دالة قديمة.
alter table public.asas_members add column if not exists gmail text;
alter table public.asas_members add column if not exists gmail_at timestamptz;

create or replace function public.asas_set_gmail(p_mail text)
 returns void language plpgsql security definer set search_path to 'public'
as $$
declare m text := lower(trim(coalesce(p_mail,'')));
begin
  if auth.uid() is null then raise exception 'forbidden' using errcode='42501'; end if;
  if m !~ '^[a-z0-9._%+-]{3,64}@(gmail|googlemail)\.com$' then raise exception 'bad gmail'; end if;
  update public.asas_members set gmail = m, gmail_at = now() where user_id = auth.uid();
end $$;
revoke all on function public.asas_set_gmail(text) from public, anon;
grant execute on function public.asas_set_gmail(text) to authenticated;

create or replace function public.asas_admin_gmails()
 returns table(gmail text, gmail_at timestamptz, org_name text, phone text)
 language plpgsql stable security definer set search_path to 'public'
as $$
begin
  if not asas_private.is_admin_caller() then raise exception 'forbidden' using errcode='42501'; end if;
  return query select m.gmail, m.gmail_at, o.name, m.phone
    from public.asas_members m join public.asas_orgs o on o.id = m.org_id
   where m.gmail is not null order by m.gmail_at;
end $$;
revoke all on function public.asas_admin_gmails() from public, anon;
grant execute on function public.asas_admin_gmails() to authenticated;
