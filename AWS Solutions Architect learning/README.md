# Knowledge Base

23 study guides in one knowledge base, with 1,589 step-by-step animations: AWS, Google Cloud, Kubernetes, containers,
Terraform, Linux, networking, Python, system design, data, SRE, cloud security, identity, MLOps,
AI engineering, solution architecture, TOGAF, and project and programme management.

## Read it

Open `study-guides/index.html` in a browser. It is the start page: it leads to the knowledge base and to every
single guide, and works offline. To read on another device, `study-guides/knowledge-base.html` alone is enough:
everything is in that one file.

## Change it

The text and animations are in `study-guides/content/`, the page templates in
`study-guides/templates/`. Rebuild with Node.js, no packages needed:

    cd study-guides
    node build.js

The build must end with `total issues: 0`. Don't edit `index.html`, `knowledge-base.html` or the `*-guide.html` files by hand:
they are generated.
