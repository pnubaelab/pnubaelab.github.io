---
layout: page
title: People
permalink: /people/
description:
nav: true
toc:
  sidebar: left
display_categories: [current, parttime, alumni]
---

<style>
.people h2.category {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 0.6rem;
  color: var(--global-text-color);
  font-family: "KorailJang", sans-serif;
  font-size: 2rem;
  font-weight: 800;
  text-transform: capitalize;
  border-bottom: 1px solid var(--global-divider-color);
  padding: 0.5rem 0 0.4rem;
  margin: 2.5rem 0 1.25rem;
}
.people h2.category .category-count {
  order: -1;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--global-text-color-light);
}

/* Current / part-time: 4-column masonry (assets/js/masonry.js, gutter 10px);
   photos keep their natural heights. */
.people-grid .grid-item {
  width: calc((100% - 30px) / 4);
  margin-bottom: 14px;
}
.person-card {
  display: flex;
  flex-direction: column;
  border-radius: 3px;
  overflow: hidden;
  background: var(--global-card-bg-color);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 4px 14px rgba(0, 0, 0, 0.05);
  color: var(--global-text-color) !important;
  text-decoration: none !important;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
}
.person-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12), 0 14px 32px rgba(0, 0, 0, 0.08);
}
.person-photo {
  position: relative;
  overflow: hidden;
  background: var(--photo-color, var(--global-divider-color));
}
.person-photo img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.person-card:hover .person-photo img {
  transform: scale(1.04);
}
.person-initials {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.4rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.92);
  background: linear-gradient(135deg, var(--global-theme-color), #8aa9d6);
}
.person-body {
  padding: 12px 14px 14px;
}
.person-name {
  font-size: 1.02rem;
  font-weight: 800;
  line-height: 1.3;
  margin: 0;
  transition: color 0.2s;
}
.person-card:hover .person-name {
  color: var(--global-theme-color);
}
.person-name-ko {
  font-size: 0.88rem;
  color: var(--global-text-color-light);
  margin-top: 1px;
}
.person-role {
  display: inline-block;
  margin-top: 8px;
  padding: 2px 9px;
  border-radius: 3px;
  font-size: 0.74rem;
  font-weight: 500;
  color: var(--global-theme-color);
  background: color-mix(in srgb, var(--global-theme-color) 12%, transparent);
}

/* Alumni: compact rows with grayscale avatars that color on hover. */
.alumni-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px 18px;
}
.alumni-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 3px;
  color: var(--global-text-color) !important;
  text-decoration: none !important;
  transition: background-color 0.2s;
}
.alumni-item:hover {
  background: var(--global-card-bg-color);
}
.alumni-avatar {
  position: relative;
  flex: 0 0 56px;
  width: 56px;
  height: 56px;
  border-radius: 3px;
  overflow: hidden;
  background: var(--photo-color, var(--global-divider-color));
}
.alumni-avatar img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 20%;
  display: block;
  filter: grayscale(1);
  transition: filter 0.3s;
}
.alumni-item:hover .alumni-avatar img {
  filter: none;
}
.alumni-avatar .person-initials {
  font-size: 1.2rem;
}
.alumni-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.alumni-name {
  font-weight: 800;
  font-size: 0.95rem;
  line-height: 1.3;
  transition: color 0.2s;
}
.alumni-item:hover .alumni-name {
  color: var(--global-theme-color);
}
.alumni-name-ko {
  font-weight: 500;
  font-size: 0.85em;
  color: var(--global-text-color-light);
}
.alumni-degree {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--global-theme-color);
  line-height: 1.4;
}
.alumni-position {
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--global-text-color-light);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* No photo (or it failed to load): keep a portrait-shaped initials tile. */
.person-photo:not(:has(img)) {
  aspect-ratio: 4 / 5;
}
@media (max-width: 992px) {
  .people-grid .grid-item { width: calc((100% - 20px) / 3); }
  .alumni-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 576px) {
  .people-grid .grid-item { width: calc((100% - 10px) / 2); margin-bottom: 10px; }
  .alumni-grid { grid-template-columns: 1fr; }
  .person-body { padding: 10px 11px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .person-card, .person-photo img { transition: none; }
  .person-card:hover, .person-card:hover .person-photo img { transform: none; }
}
</style>

<div class="people">
{% assign eager_count = 0 %}
{% for category in page.display_categories %}
  {% assign categorized_people = site.people | where: "category", category %}
  {% if categorized_people.size == 0 %}{% continue %}{% endif %}
  <h2 class="category" id="{{ category }}" data-toc-text="{% if category == 'parttime' %}Part-time{% else %}{{ category | capitalize }}{% endif %}">{% if category == 'parttime' %}Part-time{% else %}{{ category }}{% endif %}<span class="category-count">{{ categorized_people.size }}</span></h2>

  {% if category == "alumni" %}
    {% assign sorted_people = categorized_people | sort: "importance" | reverse %}
    <div class="alumni-grid">
      {% for person in sorted_people %}
        {% include people/alumni.html person=person %}
      {% endfor %}
    </div>
  {% else %}
    {% comment %} Professor, PhD, M.S, Undergraduate, then everyone else; each by importance. {% endcomment %}
    {% assign professor_people = categorized_people | where_exp: "item", "item.description contains 'Professor'" | sort: "importance" %}
    {% assign phd_people = categorized_people | where_exp: "item", "item.description contains 'PhD'" | sort: "importance" %}
    {% assign ms_people = categorized_people | where_exp: "item", "item.description contains 'M.S'" | sort: "importance" %}
    {% assign undergrad_people = categorized_people | where_exp: "item", "item.description contains 'Undergraduate'" | sort: "importance" %}
    {% assign other_people = "" | split: "" %}
    {% assign by_importance = categorized_people | sort: "importance" %}
    {% for p in by_importance %}
      {% unless p.description contains 'Professor' or p.description contains 'PhD' or p.description contains 'M.S' or p.description contains 'Undergraduate' %}
        {% assign other_people = other_people | push: p %}
      {% endunless %}
    {% endfor %}
    {% assign sorted_people = professor_people | concat: phd_people | concat: ms_people | concat: undergrad_people | concat: other_people %}
    <div class="grid people-grid">
      {% for person in sorted_people %}
        {% assign eager_count = eager_count | plus: 1 %}
        {% assign is_eager = false %}{% if eager_count <= 4 %}{% assign is_eager = true %}{% endif %}
        <div class="grid-item">{% include people/card.html person=person eager=is_eager %}</div>
      {% endfor %}
    </div>
  {% endif %}
{% endfor %}
</div>
