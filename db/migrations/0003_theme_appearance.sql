-- Appearance settings that the editor already stores on the document but the
-- theme table was missing: layout, social link layout, text colour and card opacity.
alter table profile_themes
  add column if not exists layout text not null default 'vertical',
  add column if not exists social_layout text not null default 'horizontal',
  add column if not exists text_color text not null default '#ffffff',
  add column if not exists card_opacity real not null default 0.8;

alter table profile_themes
  drop constraint if exists profile_themes_layout_check,
  drop constraint if exists profile_themes_social_layout_check,
  drop constraint if exists profile_themes_card_opacity_check;

alter table profile_themes
  add constraint profile_themes_layout_check
    check (layout in ('vertical', 'grid', 'masonry')),
  add constraint profile_themes_social_layout_check
    check (social_layout in ('horizontal', 'grid', 'vertical', 'masonry')),
  add constraint profile_themes_card_opacity_check
    check (card_opacity >= 0 and card_opacity <= 1);
