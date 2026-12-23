---
layout: page
permalink: /blog/
title: Blog
nav: true
nav_order: 1
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 5
  sort_field: date
  sort_reverse: true
  trail:
    before: 1 # The number of links before the current page
    after: 3 # The number of links after the current page
---


{% assign featured_posts = site.posts | where: "featured", "true" %}
{% if featured_posts.size > 0 %}
<br>

<div class="container featured-posts">
{% assign is_even = featured_posts.size | modulo: 2 %}
<div class="row row-cols-{% if featured_posts.size <= 2 or is_even == 0 %}2{% else %}3{% endif %}">
{% for post in featured_posts %}
<div class="col mb-4">
<a href="{{ post.url | relative_url }}">
<div class="card hoverable">
<div class="row g-0">
<div class="col-md-12">
<div class="card-body">
<div class="float-right">
<i class="fa-solid fa-thumbtack fa-xs"></i>
</div>
<h3 class="card-title text-lowercase">{{ post.title }}</h3>
<p class="card-text">{{ post.description }}</p>

                    {% assign year = post.date | date: "%Y" %}

                    <p class="post-meta">
                      <a href="{{ year | prepend: '/blog/' | relative_url }}">
                        <i class="fa-solid fa-calendar fa-sm"></i> {{ year }} </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </a>
        </div>
      {% endfor %}
      </div>
    </div>
    <hr>

{% endif %}

  <ul class="post-list">

    {% if page.pagination.enabled %}
      {% assign postlist = paginator.posts %}
    {% else %}
      {% assign postlist = site.posts %}
    {% endif %}

    {% for post in postlist %}

    {% assign year = post.date | date: "%Y" %}
    {% assign categories = post.categories | join: "" %}

    {%- comment -%}
      Jekyll splits a tag string like "A, Two Words, C" on spaces; rejoin it
      and split on commas so multi-word tags survive.
    {%- endcomment -%}
    {%- assign raw_tags = post.tags | join: ' ' -%}
    {%- if raw_tags contains ',' -%}
      {%- assign src_tags = raw_tags | split: ',' -%}
    {%- else -%}
      {%- assign src_tags = post.tags -%}
    {%- endif -%}
    {%- assign tag_list = '' -%}
    {%- for t in src_tags -%}
      {%- assign tt = t | strip -%}
      {%- if tt != '' -%}{%- assign tag_list = tag_list | append: tt | append: '|' -%}{%- endif -%}
    {%- endfor -%}
    {%- assign post_tags = tag_list | split: '|' -%}

    {%- assign author_field = post.author | default: post.authors -%}
    {%- assign authors = author_field | arrayify -%}

    <li class="blog-post-item">
      <div class="blog-post-row">
        <div class="blog-post-main">
          <h3>
          {% if post.redirect == blank %}
            <a class="post-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
          {% elsif post.redirect contains '://' %}
            <a class="post-title" href="{{ post.redirect }}" target="_blank" rel="noopener">{{ post.title }}
              <i class="fa-solid fa-arrow-up-right-from-square blog-ext-icon"></i></a>
          {% else %}
            <a class="post-title" href="{{ post.redirect | relative_url }}">{{ post.title }}</a>
          {% endif %}
          </h3>
          {% if post.description %}<p class="blog-post-desc">{{ post.description }}</p>{% endif %}

          <div class="post-meta blog-post-meta">
            {%- if author_field -%}
              <span class="blog-authors">
              {%- for a in authors -%}
                {%- assign a_t = a | strip -%}
                {%- assign person = site.people | where_exp: 'p', 'p.title and p.title contains a_t' | first -%}
                <span class="blog-author" title="{{ person.title | default: a_t }}">
                  {%- if person and person.img -%}
                    <img src="{% include person_thumb_url.liquid person=person %}" alt="{{ a_t }}" loading="lazy">
                  {%- else -%}
                    <span class="blog-author-fallback"><i class="fa-solid fa-user"></i></span>
                  {%- endif -%}
                  {%- if person -%}
                    {%- assign en_name = person.title | split: '(' | first | strip -%}
                  {%- else -%}
                    {%- assign en_name = a_t -%}
                  {%- endif -%}
                  <span class="blog-author-name">{{ en_name }}</span>
                </span>
              {%- endfor -%}
              </span>
              <span class="blog-dot">&middot;</span>
            {%- endif -%}
            <span>{{ post.date | date: '%b %d, %Y' }}</span>
            {% if post.external_source %}
              <span class="blog-dot">&middot;</span>
              <span>{{ post.external_source }}</span>
            {% endif %}
          </div>

          <div class="post-tags blog-post-tags">
            <a class="blog-chip blog-chip-year" href="{{ year | prepend: '/blog/' | relative_url }}">
              <i class="fa-solid fa-calendar fa-xs"></i> {{ year }}</a>
            {% for tag in post_tags %}
              <a class="blog-chip" href="{{ tag | slugify | prepend: '/blog/tag/' | relative_url }}">#{{ tag }}</a>
            {% endfor %}
            {% if categories != "" %}
              {% for category in post.categories %}
                <a class="blog-chip" href="{{ category | slugify | prepend: '/blog/category/' | relative_url }}">
                  <i class="fa-solid fa-tag fa-xs"></i> {{ category }}</a>
              {% endfor %}
            {% endif %}
          </div>
        </div>

        {% if post.thumbnail %}
          <div class="blog-post-thumb">
            <img src="{{ post.thumbnail | relative_url }}" alt="{{ post.title }}" loading="lazy">
          </div>
        {% endif %}
      </div>
    </li>

    {% endfor %}

  </ul>

{% if page.pagination.enabled %}
{% include pagination.liquid %}
{% endif %}


<style>
  .post-list .blog-post-item { padding: 1.6rem 0; }
  .blog-post-row { display: flex; gap: 1.5rem; align-items: flex-start; }
  .blog-post-main { flex: 1; min-width: 0; }
  .blog-post-item h3 { font-size: 1.35rem; font-weight: 800; margin-bottom: 0.35rem; line-height: 1.35; }
  .blog-post-item .post-title { transition: color 0.15s; }
  .blog-ext-icon { font-size: 0.7em; opacity: 0.45; margin-left: 0.2rem; vertical-align: 0.15em; }
  .blog-post-desc { color: var(--global-text-color); opacity: 0.85; margin-bottom: 0.7rem; line-height: 1.55; }

  .post-list .blog-post-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin-bottom: 0.55rem; }
  .blog-dot { opacity: 0.5; }
  .blog-authors { display: inline-flex; flex-wrap: wrap; gap: 0.6rem; }
  .blog-author { display: inline-flex; align-items: center; gap: 0.4rem; color: var(--global-text-color); font-weight: 500; }
  .blog-author img, .blog-author-fallback {
    width: 26px; height: 26px; border-radius: 50%; object-fit: cover;
    border: 1px solid var(--global-divider-color); flex-shrink: 0;
  }
  .blog-author-fallback {
    display: inline-flex; align-items: center; justify-content: center;
    font-size: 0.7rem; background: var(--global-bg-color); color: var(--global-text-color-light);
  }

  .post-list .blog-post-tags { display: flex; flex-wrap: wrap; gap: 0.35rem; padding-top: 0; }
  .post-list .blog-chip {
    font-size: 0.75rem; padding: 0.15rem 0.6rem; border-radius: 999px;
    border: 1px solid var(--global-divider-color); color: var(--global-text-color-light);
    transition: border-color 0.15s, color 0.15s;
  }
  .post-list .blog-chip:hover { border-color: var(--global-theme-color); color: var(--global-theme-color); }
  .post-list .blog-chip-year { font-weight: 500; }

  .blog-post-thumb { flex: 0 0 180px; }
  .blog-post-thumb img { width: 100%; height: 120px; object-fit: cover; border-radius: 8px; }
  @media (max-width: 576px) {
    .blog-post-row { flex-direction: column-reverse; gap: 0.8rem; }
    .blog-post-thumb { flex-basis: auto; width: 100%; }
    .blog-post-thumb img { height: 160px; }
  }
</style>
