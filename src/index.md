---
uid: index
description: "Introduction to Intent Architect — the control plane for agentic .NET development — with links to getting started, key concepts, and a demo of the latest features."
---

<script>
  if (!window.location.pathname.endsWith('.html')) {
    var p = window.location.pathname.replace(/\/?$/, '/');
    history.replaceState(null, '', p + 'index.html' + window.location.search + window.location.hash);
  }
</script>

<div class="ia-overview">

<section class="ia-hero">
  <div class="ia-hero-eyebrow">
    <i class="bi bi-stars" aria-hidden="true"></i>
    <span>Control Plane for Agentic Development</span>
  </div>

# Introduction to Intent Architect

  <p class="ia-hero-lead">Intent Architect is the first end-to-end control plane for agentic software development.</p>

  <p class="ia-hero-sub">It's the platform teams use to turn AI into a well-governed, repeatable, and enterprise-scale software delivery system, using their preferred service providers and coding harnesses. It brings living specifications, reliable architectural guardrails, authoritative design blueprints, and intent-based review systems to agentic development – adding the control teams need to scale it quickly, safely, and reliably.</p>

  <div class="ia-hero-actions">
    <a href="xref:getting-started.get-the-application">
      <i class="bi bi-rocket-takeoff" aria-hidden="true"></i>
      <span>Get Intent Architect</span>
    </a>
    <a href="xref:how-to.make-your-first-change">
      <i class="bi bi-play-circle" aria-hidden="true"></i>
      <span>Make Your First Change</span>
    </a>
    <a href="xref:how-to-guides">
      <i class="bi bi-grid" aria-hidden="true"></i>
      <span>Browse How-to Guides</span>
    </a>
  </div>

  <div class="ia-hero-showcase">
    <img src="introducing/images/docs-landing-page-v1.png" alt="Intent Architect overview showing Specifications, Changes Review, Services Designer, and AI Assistant" />
  </div>
</section>

## Key Concepts

<ul class="cards-grid cards-2x2">
  <li>
    <div class="card">
      <span class="icon" aria-hidden="true">
        <svg class="landing-svg" viewBox="0 0 24 24">
          <path d="M12 2l9 4.5-9 4.5-9-4.5 9-4.5z"/>
          <path d="M3 11l9 4.5 9-4.5"/>
          <path d="M3 16l9 4.5 9-4.5"/>
        </svg>
      </span>
      <div class="content">
        <strong class="card-title">Living Specifications and Mockups</strong>
        <p class="card-text">Hold agents accountable and prevent behavioural regressions. Living specs give you an always-accurate, proven description of your system's behaviour, so you can track how it evolves in natural language. Plus, preview changes as mockups of your actual system before implementation.</p>
      </div>
      <a href="xref:key-concepts.non-deterministic-codegen" aria-label="Living Specifications and Mockups"></a>
    </div>
  </li>
  <li>
    <div class="card">
      <span class="icon" aria-hidden="true">
        <svg class="landing-svg" viewBox="0 0 24 24">
          <path d="M20.5 12a8.5 8.5 0 0 1-14.2 6.3M3.5 12a8.5 8.5 0 0 1 14.2-6.3"/>
          <path d="M17.7 2.5v3.2h-3.2M6.3 21.5v-3.2h3.2"/>
          <path d="M8.8 12.2l2.2 2.2 4.2-4.6"/>
        </svg>
      </span>
      <div class="content">
        <strong class="card-title">Intent-based Review Systems</strong>
        <p class="card-text">Quickly validate intent and keep up with agentic coding volume. Spec diffs show behavioural changes, model-centric diffs show design and architectural changes, and risk classification surfaces the files that really need review. This adds a deterministic review layer, so you don't rely on tests and agentic reviews alone.</p>
      </div>
      <a href="xref:key-concepts.codebase-integration" aria-label="Intent-based Review Systems"></a>
    </div>
  </li>
  <li>
    <div class="card">
      <span class="icon" aria-hidden="true">
        <svg class="landing-svg" viewBox="0 0 24 24">
          <rect x="8.4" y="2.4" width="7.2" height="7.2" rx="1.3"/>
          <rect x="2.4" y="12.6" width="7.2" height="7.2" rx="1.3"/>
          <rect x="14.4" y="12.6" width="7.2" height="7.2" rx="1.3"/>
        </svg>
      </span>
      <div class="content">
        <strong class="card-title">Reliable Architectural Guardrails</strong>
        <p class="card-text">Safeguard codebase quality and maintainability. Intent Architect's advanced guardrail system combines both deterministic and probabilistic enforcement to ensure architectural adherence without adding to the validation burden, and scales across teams without developers having to internalize their standards and context files to validate agentic adherence.</p>
      </div>
      <a href="xref:key-concepts.deterministic-codegen" aria-label="Reliable Architectural Guardrails"></a>
    </div>
  </li>
  <li>
    <div class="card">
      <span class="icon" aria-hidden="true">
        <svg class="landing-svg" viewBox="0 0 24 24">
          <rect x="2" y="3" width="8" height="5" rx="1"/>
          <rect x="14" y="3" width="8" height="5" rx="1"/>
          <rect x="8" y="16" width="8" height="5" rx="1"/>
          <path d="M6 8v4h12V8M12 12v4"/>
        </svg>
      </span>
      <div class="content">
        <strong class="card-title">Authoritative Design Blueprints</strong>
        <p class="card-text">Stay on top of your system's design and minimize technical and cognitive debt. Living blueprints give you an always-accurate visualisation of your design, making architectural decisions explicit and visible to the whole team. And provide an intuitive way to consistently confirm whether agents are meeting your specifications and making good design decisions.</p>
      </div>
      <a href="xref:key-concepts.visual-modeling" aria-label="Authoritative Design Blueprints"></a>
    </div>
  </li>
</ul>

---

## Watch a demo of the latest features

<div class="ia-video-frame">
  <iframe src="https://www.youtube.com/embed/ynpJXprfuZ4?si=0hVqMXMS4O8MDvav" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

Watch the Intent Architect v5.4 agentic-development demo.

In this video, Gareth Baars (founder and CEO of Intent Architect) walks through what’s new in v5.4 and how it elevates spec-driven development and agentic delivery. A key theme is keeping living specs aligned with implementation—detecting when “intent” and code drift, and providing workflows to bring them back together. Gareth also shows Intent Architect’s updated approach to code reviews, focusing on reviewing intent and evidence rather than trying to read (or AI-summarize) every line of code, plus a look at how the Intent Architect team uses these workflows end-to-end.

What’s covered in this demo — how to:
- Use Change specs and Capability specs to structure SDD in Intent Architect
- Keep requirements aligned with code and address spec drift as it happens
- Extract specs from an existing codebase to establish trustworthy baseline intent
- Streamline PR reviews with intent- and architecture-aware review systems
- Use visual explorer diagrams and richer context for understanding changes
- Configure agent skills/rules and manage work with the Work Item Manager
- See the Intent Architect team’s agentic workflow from requirements through validation

---

## Next Steps

<div class="ia-next-steps">
  <a href="xref:getting-started.get-the-application">
    <div>
      <strong>Get Intent Architect</strong>
      <span>Download, install, and configure your workspace</span>
    </div>
    <i class="bi bi-arrow-right" aria-hidden="true"></i>
  </a>
  <a href="xref:how-to.make-your-first-change">
    <div>
      <strong>Make your first change with the AI</strong>
      <span>From opening your code to a reviewed commit</span>
    </div>
    <i class="bi bi-arrow-right" aria-hidden="true"></i>
  </a>
</div>

</div>
