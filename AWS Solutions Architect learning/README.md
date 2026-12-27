# The Visual Book of Cloud, Systems and AI

21 study guides in one book, with 1,440 step-by-step animations: AWS, Kubernetes, containers,
Terraform, Linux, networking, Python, system design, data, SRE, cloud security, identity, MLOps,
AI engineering, solution architecture and TOGAF.

## Read it

Open `study-guides/index.html` in a browser. It is the start page: it leads to the book and to every
single guide, and works offline. To read on another device, `study-guides/book.html` alone is enough:
the whole book is in that one file.

## Change it

The text and animations are in `study-guides/content/`, the page templates in
`study-guides/templates/`. Rebuild with Node.js, no packages needed:

    cd study-guides
    node build.js

The build must end with `total issues: 0`. Don't edit `index.html`, `book.html` or the `*-guide.html` files by hand:
they are generated.
