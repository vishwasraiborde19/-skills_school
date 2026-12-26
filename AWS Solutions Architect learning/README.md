# The Visual Book of Cloud, Systems and AI

17 study guides in one book, with 1,340 step-by-step animations: AWS, Kubernetes, containers,
Terraform, Linux, networking, Python, system design, data, SRE, cloud security, identity, MLOps,
AI engineering, solution architecture and TOGAF.

## Read it

Download `study-guides/book.html` and open it in a browser. It is one file and works offline.
`study-guides/index.html` is the start page for the single guides.

## Change it

The text and animations are in `study-guides/content/`. Rebuild with Node.js, no packages needed:

    cd study-guides
    node build.js

The build must end with `total issues: 0`. Don't edit `book.html` or the `*-guide.html` files by hand:
they are generated.
