-- Lighting uses the existing lead/customer workflow and permission policies.
insert into public.pipelines (slug, name, accent, accent_ink, accent_soft, sort_order)
values ('permanent-lighting', 'Permanent Outdoor Lighting', '#795125', '#68451E', '#F7EDDD', 5)
on conflict (slug) do nothing;

insert into public.commission_rules (pipeline_id, type, flat_amount_cents, percent_bps, value_basis)
select id, 'flat', 0, 0, 'total_contract' from public.pipelines where slug = 'permanent-lighting'
on conflict (pipeline_id) do nothing;
