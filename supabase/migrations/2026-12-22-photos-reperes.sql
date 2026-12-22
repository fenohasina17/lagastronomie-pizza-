-- Mise à jour « Donner envie » : photos des plats, repères épicé / végétarien, badge « Le plus commandé ».
-- À exécuter une fois dans Supabase : SQL Editor → New query → coller ce fichier → Run.
-- Peut être relancé sans risque.

-- ---------- Plats : photo et repères ----------
alter table public.plats add column if not exists photo text not null default '';
alter table public.plats add column if not exists epice boolean not null default false;
alter table public.plats add column if not exists vegetarien boolean not null default false;
alter table public.plats drop constraint if exists plats_photo_format;
alter table public.plats add constraint plats_photo_format
  check (photo = '' or (photo ~ '^https://' and length(photo) <= 500));

-- ---------- Stockage des photos ----------
-- Dossier « plats » : lisible par tous (le site affiche les photos), modifiable par les admins seulement.
-- 1 Mo au plus par fichier : l'admin réduit les photos avant l'envoi (≈ 100 à 250 Ko).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('plats', 'plats', true, 1048576, array['image/webp', 'image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "photos plats : lecture admin" on storage.objects;
drop policy if exists "photos plats : ajout" on storage.objects;
drop policy if exists "photos plats : modification" on storage.objects;
drop policy if exists "photos plats : suppression" on storage.objects;
create policy "photos plats : lecture admin" on storage.objects for select to authenticated
  using (bucket_id = 'plats' and public.est_admin());
create policy "photos plats : ajout" on storage.objects for insert to authenticated
  with check (bucket_id = 'plats' and public.est_admin());
create policy "photos plats : modification" on storage.objects for update to authenticated
  using (bucket_id = 'plats' and public.est_admin()) with check (bucket_id = 'plats' and public.est_admin());
create policy "photos plats : suppression" on storage.objects for delete to authenticated
  using (bucket_id = 'plats' and public.est_admin());

-- ---------- « Le plus commandé » ----------
-- Les 3 plats présents dans le plus de commandes sur 30 jours (au moins 5 commandes chacun).
-- Ne renvoie que des noms de plats et des nombres : aucune commande n'est lisible par le site.
create or replace function public.plus_commandes()
returns table (nom text, nb bigint)
language sql stable security definer set search_path = public as $$
  select x ->> 'nom', count(distinct c.id)
  from public.commandes c cross join lateral jsonb_array_elements(c.lignes) x
  where c.cree_le > now() - interval '30 days'
  group by 1
  having count(distinct c.id) >= 5
  order by 2 desc, 1
  limit 3;
$$;
revoke all on function public.plus_commandes() from public;
grant execute on function public.plus_commandes() to anon, authenticated;

-- Interrupteur dans l'admin (onglet Réglages).
insert into public.reglages (cle, valeur) values ('top_ventes', 'oui') on conflict (cle) do nothing;

notify pgrst, 'reload schema';
