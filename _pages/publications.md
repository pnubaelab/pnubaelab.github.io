---
layout: page
permalink: /publications/
title: Publications
description:
nav: true
nav_order: 2
toc:
  sidebar: left
collabo_background: true
---

{% include collabo.liquid %}

<section class="publications-reading-pane" aria-label="Publication list">

{% include pub_stats.liquid %}

{% include bib_search.liquid %}

<div class="publications">
{% bibliography %}

</div>

</section>
