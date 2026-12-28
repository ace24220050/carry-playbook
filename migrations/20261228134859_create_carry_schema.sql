-- Carry: versioned playbooks that learn from every project.
-- Every table is private to its owner. The Data API is the only browser-facing
-- path; row-level security is the boundary, not the publishable key.

create table public.playbooks (
  id                 bigint generated always as identity primary key,
  owner_id           text not null default auth.uid()
                     references auth."user"(id) on delete cascade,
  name               text not null,
  description        text not null default '',
  current_version_id bigint,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint playbooks_name_check check (char_length(btrim(name)) between 1 and 100)
);

create table public.playbook_versions (
  id                bigint generated always as identity primary key,
  playbook_id       bigint not null references public.playbooks(id) on delete cascade,
  owner_id          text not null default auth.uid()
                    references auth."user"(id) on delete cascade,
  version_number    integer not null,
  steps             jsonb not null default '[]'::jsonb,
  change_summary    text not null default '',
  source_project_id bigint,
  created_at        timestamptz not null default now(),
  constraint playbook_versions_version_check check (version_number > 0),
  constraint playbook_versions_steps_check check (jsonb_typeof(steps) = 'array'),
  constraint playbook_versions_number_unique unique (playbook_id, version_number)
);

alter table public.playbooks
  add constraint playbooks_current_version_fk
  foreign key (current_version_id) references public.playbook_versions(id)
  on delete set null;

create table public.projects (
  id           bigint generated always as identity primary key,
  owner_id     text not null default auth.uid()
               references auth."user"(id) on delete cascade,
  playbook_id  bigint not null references public.playbooks(id) on delete cascade,
  version_id   bigint not null references public.playbook_versions(id),
  name         text not null,
  client_name  text not null default '',
  status       text not null default 'active',
  progress     jsonb not null default '{}'::jsonb,
  started_at   timestamptz not null default now(),
  closed_at    timestamptz,
  created_at   timestamptz not null default now(),
  constraint projects_name_check check (char_length(btrim(name)) between 1 and 120),
  constraint projects_status_check check (status in ('active', 'closed')),
  constraint projects_closed_at_check check ((status = 'closed') = (closed_at is not null)),
  constraint projects_progress_check check (jsonb_typeof(progress) = 'object')
);

create table public.lessons (
  id                  bigint generated always as identity primary key,
  owner_id            text not null default auth.uid()
                      references auth."user"(id) on delete cascade,
  project_id          bigint not null references public.projects(id) on delete cascade,
  playbook_id         bigint not null references public.playbooks(id) on delete cascade,
  title               text not null,
  observation          text not null default '',
  change_type         text not null,
  target_step_id      text,
  proposed_title      text not null default '',
  proposed_detail     text not null default '',
  proposed_owner_role text not null default '',
  status              text not null default 'proposed',
  reviewed_at         timestamptz,
  promoted_version_id bigint references public.playbook_versions(id) on delete set null,
  created_at          timestamptz not null default now(),
  constraint lessons_title_check check (char_length(btrim(title)) between 1 and 160),
  constraint lessons_change_type_check check (change_type in ('add', 'edit', 'remove')),
  constraint lessons_status_check check (status in ('proposed', 'carried', 'rejected')),
  constraint lessons_target_check check (
    (change_type = 'add' and target_step_id is null)
    or (change_type in ('edit', 'remove') and target_step_id is not null)
  ),
  constraint lessons_proposed_title_check check (
    change_type = 'remove' or char_length(btrim(proposed_title)) > 0
  ),
  constraint lessons_carried_version_check check (
    (status = 'carried') = (promoted_version_id is not null)
  ),
  constraint lessons_reviewed_check check (
    (status = 'proposed') = (reviewed_at is null)
  )
);

create index playbooks_owner_idx on public.playbooks (owner_id);
create index playbooks_current_version_idx on public.playbooks (current_version_id);
create index playbook_versions_owner_idx on public.playbook_versions (owner_id);
create index projects_owner_idx on public.projects (owner_id);
create index projects_playbook_idx on public.projects (playbook_id);
create index projects_version_idx on public.projects (version_id);
create index lessons_owner_idx on public.lessons (owner_id);
create index lessons_project_idx on public.lessons (project_id);
create index lessons_playbook_idx on public.lessons (playbook_id);
create index lessons_promoted_version_idx on public.lessons (promoted_version_id);
create index lessons_status_idx on public.lessons (owner_id, status);

alter table public.playbooks enable row level security;
alter table public.playbook_versions enable row level security;
alter table public.projects enable row level security;
alter table public.lessons enable row level security;

-- Playbooks -----------------------------------------------------------------

create policy "playbooks_select_own"
  on public.playbooks for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "playbooks_insert_own"
  on public.playbooks for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "playbooks_update_own"
  on public.playbooks for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- Versions are immutable. No update or delete policy or grant exists. --------

create policy "playbook_versions_select_own"
  on public.playbook_versions for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "playbook_versions_insert_own"
  on public.playbook_versions for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1
      from public.playbooks p
      where p.id = playbook_id
        and p.owner_id = (select auth.uid())
    )
  );

-- Projects ------------------------------------------------------------------

create policy "projects_select_own"
  on public.projects for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "projects_insert_own"
  on public.projects for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1
      from public.playbooks p
      where p.id = playbook_id
        and p.owner_id = (select auth.uid())
    )
    and exists (
      select 1
      from public.playbook_versions v
      where v.id = version_id
        and v.owner_id = (select auth.uid())
    )
  );

create policy "projects_update_own"
  on public.projects for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1
      from public.playbooks p
      where p.id = playbook_id
        and p.owner_id = (select auth.uid())
    )
    and exists (
      select 1
      from public.playbook_versions v
      where v.id = version_id
        and v.owner_id = (select auth.uid())
    )
  );

-- Lessons -------------------------------------------------------------------

create policy "lessons_select_own"
  on public.lessons for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "lessons_insert_own"
  on public.lessons for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1
      from public.projects p
      where p.id = project_id
        and p.owner_id = (select auth.uid())
    )
    and exists (
      select 1
      from public.playbooks pb
      where pb.id = playbook_id
        and pb.owner_id = (select auth.uid())
    )
  );

create policy "lessons_update_own"
  on public.lessons for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

grant select, insert, update on public.playbooks to authenticated;
grant select, insert on public.playbook_versions to authenticated;
grant select, insert, update on public.projects to authenticated;
grant select, insert, update on public.lessons to authenticated;

-- Create a playbook and its immutable v1 in one transaction. ----------------
create or replace function public.create_playbook(
  p_name text,
  p_description text,
  p_steps jsonb
)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_playbook_id bigint;
  v_version_id bigint;
begin
  if p_name is null or char_length(btrim(p_name)) = 0 then
    raise exception 'playbook name is required' using errcode = '22023';
  end if;

  if p_steps is null or jsonb_typeof(p_steps) <> 'array' then
    raise exception 'steps must be a JSON array' using errcode = '22023';
  end if;

  insert into public.playbooks (name, description)
  values (btrim(p_name), coalesce(p_description, ''))
  returning id into v_playbook_id;

  insert into public.playbook_versions
    (playbook_id, version_number, steps, change_summary)
  values
    (v_playbook_id, 1, p_steps, 'Initial playbook')
  returning id into v_version_id;

  update public.playbooks
  set current_version_id = v_version_id,
      updated_at = now()
  where id = v_playbook_id;

  return v_playbook_id;
end;
$$;

-- Promote one reviewed lesson into a new immutable version. -----------------
create or replace function public.promote_lesson(p_lesson_id bigint)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_lesson public.lessons%rowtype;
  v_playbook public.playbooks%rowtype;
  v_current public.playbook_versions%rowtype;
  v_new_version public.playbook_versions%rowtype;
  v_project_name text;
  v_steps jsonb;
  v_version_number integer;
  v_target_count integer;
  v_change jsonb;
begin
  select * into v_lesson
  from public.lessons
  where id = p_lesson_id
  for update;

  if not found then
    raise exception 'lesson not found' using errcode = 'P0002';
  end if;

  if v_lesson.status <> 'proposed' then
    raise exception 'lesson is not waiting for review' using errcode = '22023';
  end if;

  select * into v_playbook
  from public.playbooks
  where id = v_lesson.playbook_id
  for update;

  if not found then
    raise exception 'playbook not found' using errcode = 'P0002';
  end if;

  select * into v_current
  from public.playbook_versions
  where id = v_playbook.current_version_id;

  if not found then
    raise exception 'current version not found' using errcode = 'P0002';
  end if;

  select name into v_project_name
  from public.projects
  where id = v_lesson.project_id;

  select coalesce(max(version_number), 0) + 1
  into v_version_number
  from public.playbook_versions
  where playbook_id = v_playbook.id;

  v_change := jsonb_build_object(
    'lessonId', v_lesson.id,
    'lessonTitle', v_lesson.title,
    'projectId', v_lesson.project_id,
    'projectName', v_project_name,
    'version', v_version_number
  );

  if v_lesson.change_type = 'add' then
    v_steps := v_current.steps || jsonb_build_array(
      jsonb_build_object(
        'id', gen_random_uuid()::text,
        'title', v_lesson.proposed_title,
        'detail', v_lesson.proposed_detail,
        'ownerRole', v_lesson.proposed_owner_role,
        'origin', v_change
      )
    );
  elsif v_lesson.change_type = 'edit' then
    select count(*) into v_target_count
    from jsonb_array_elements(v_current.steps) s
    where s->>'id' = v_lesson.target_step_id;

    if v_target_count = 0 then
      raise exception 'target step not found' using errcode = 'P0002';
    end if;

    select coalesce(jsonb_agg(
      case
        when s->>'id' = v_lesson.target_step_id then
          s || jsonb_build_object(
            'title', v_lesson.proposed_title,
            'detail', v_lesson.proposed_detail,
            'ownerRole', v_lesson.proposed_owner_role,
            'lastChanged', v_change
          )
        else s
      end
      order by ord
    ), '[]'::jsonb)
    into v_steps
    from jsonb_array_elements(v_current.steps) with ordinality as t(s, ord);
  elsif v_lesson.change_type = 'remove' then
    select count(*) into v_target_count
    from jsonb_array_elements(v_current.steps) s
    where s->>'id' = v_lesson.target_step_id;

    if v_target_count = 0 then
      raise exception 'target step not found' using errcode = 'P0002';
    end if;

    select coalesce(jsonb_agg(s order by ord) filter (
      where s->>'id' <> v_lesson.target_step_id
    ), '[]'::jsonb)
    into v_steps
    from jsonb_array_elements(v_current.steps) with ordinality as t(s, ord);

    if v_steps = '[]'::jsonb then
      raise exception 'a playbook needs at least one step' using errcode = '22023';
    end if;
  else
    raise exception 'unsupported change type' using errcode = '22023';
  end if;

  insert into public.playbook_versions
    (playbook_id, version_number, steps, change_summary, source_project_id)
  values
    (v_playbook.id, v_version_number, v_steps, v_lesson.title, v_lesson.project_id)
  returning * into v_new_version;

  update public.playbooks
  set current_version_id = v_new_version.id,
      updated_at = now()
  where id = v_playbook.id;

  update public.lessons
  set status = 'carried',
      reviewed_at = now(),
      promoted_version_id = v_new_version.id
  where id = v_lesson.id;

  return v_new_version.id;
end;
$$;

revoke all on function public.create_playbook(text, text, jsonb) from public, anon;
revoke all on function public.promote_lesson(bigint) from public, anon;

grant execute on function public.create_playbook(text, text, jsonb) to authenticated;
grant execute on function public.promote_lesson(bigint) to authenticated;
