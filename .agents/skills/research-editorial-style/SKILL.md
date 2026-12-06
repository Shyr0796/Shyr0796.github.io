---
name: research-editorial-style
description: Style Chun Song's academic homepage, research publications, and long-form notes using the site's editorial typography, palette, and article patterns.
---

# Research editorial style

Use this skill for chun-song.com. The site is static HTML and CSS. Use the assets and CSS in this repository. Keep scientific diagrams intact and use original site branding, prose, and artwork.

## Page hierarchy

- Keep a compact navigation row with About, Research, Notes, News, and CV.
- Place peer-reviewed papers under **Publications**, including author order, venue, year, and available paper, DOI, code, and poster links.
- Use **Notes & Commentary** for public reflections, commentary, and work in progress. Label articles with their actual publication date and status. Keep private drafts outside the deployed tree.
- Preserve existing biography, institutional attribution, contact links, image alternatives, and article links when adjusting layout.

## Layout and type

- Use Source Serif 4 for headings and long-form prose and DM Sans for navigation, metadata, and controls. Use the fallback stacks in `styles.css`.
- Apply the existing paper (#f7f4eb), surface (#fdfbf5), ink (#272b24), rust (#853c29), and muted green (#384c3d) tokens. Warm tinted backgrounds distinguish notes and portrait areas. Reserve stronger color for links and actions.
- Use substantial section spacing, thin borders, and narrow prose columns. Publication grids collapse from three columns to two and then one. Keep figures legible on small screens.
- Put substantive diagrams beside the finding they support or above their publication details. Use actual exports, preserve aspect ratio, and write alt text and captions that explain what readers should notice. Avoid placing captions inside bitmap images.

## Long-form article pattern

Use the shared site header and footer. Add an article within main with an `.article-header` for the title, `.article-deck` for a short summary, and `.article-meta` for author, date, and status. Set `<html lang>` and include a descriptive page title.

Within `.article-prose`, use section headings in logical order and `figure` with `figcaption`. Link to the article from Notes & Commentary once there is supplied publishable text.

- Research note: open with the question and principal result, then describe evidence, methods, limitations, and references.
- Tool or workflow article: state the problem and intended audience, then show the workflow and explain when it is appropriate.
- Release or project update: lead with what changed, show a representative example or figure, and link to relevant materials.
- Commentary: state the observation or argument up front, give evidence and context, and identify open questions where appropriate.

## References

The robotics study uses a findings-led structure with a table of contents, method sections, and descriptive captions. The agent guide uses diagrams aligned with individual workflows. The Economic Index announcement pairs a release with methods and charts. The interpretability article presents visual evidence alongside each observation. Use these editorial patterns with Chun Song's own material.

- [What work can robots do?](https://www.anthropic.com/research/what-work-can-robots-do)
- [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents)
- [The Anthropic Economic Index](https://www.anthropic.com/research/the-anthropic-economic-index)
- [Tracing the thoughts of a large language model](https://www.anthropic.com/research/tracing-thoughts-language-model)

## Verify

Run the static site from the repository root with `python3 -m http.server 8000 --bind 127.0.0.1`. Verify navigation, mobile overflow, the CV and publication images, keyboard focus, and readability with fonts unavailable.
