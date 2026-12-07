-- Shared publish ledger (winplayboxsite project, schema videobot).
-- Adds `meta` to videobot_channel_posts_status so the old pipeline's due.ts can see
-- meta = 'pending' rows written by channel repos (they upload to YouTube, Remotion fans out socially).
-- Additive: existing keys are unchanged. Before applying, 0 rows had meta = 'pending' (audited 2026-12-08).
create or replace function public.videobot_channel_posts_status(p_items jsonb) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('channel', c.channel, 'date', c.date, 'slot', c.slot, 'n', c.n, 'status', c.status,
                                               'youtube_id', c.youtube_id, 'social', c.social, 'meta', c.meta)), '[]')
  from videobot.channel_posts c
  join jsonb_to_recordset(coalesce(p_items, '[]')) as i(channel text, date date, slot int) on i.channel = c.channel and i.date = c.date and i.slot = c.slot
$$;

revoke all on function public.videobot_channel_posts_status(jsonb) from public, anon, authenticated;
grant execute on function public.videobot_channel_posts_status(jsonb) to service_role;
