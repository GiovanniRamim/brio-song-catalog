A Brio powered playlist for young bats.

## Deploy to GitHub Pages

The workflow deploys automatically when changes are pushed to `main`. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.

Without a custom domain, the site is published at `https://giovanniramim.github.io/the-gothify/`. The workflow uses that repository path automatically. If `public/CNAME` exists, it builds the site for the domain root instead.

## Use a custom domain

You must own `thegothify.io` through a domain registrar. First configure DNS at your registrar:

- For the apex domain (`thegothify.io`), add A records for `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`.
- Optionally add the corresponding AAAA records from GitHub's Pages documentation for IPv6.
- For `www.thegothify.io`, add a CNAME record pointing to `GiovanniRamim.github.io`.

Then enter `thegothify.io` under **Settings → Pages → Custom domain**. Add a file named `public/CNAME` containing exactly `thegothify.io`, then push to `main`. Once DNS has propagated and GitHub Pages has issued the certificate, enable **Enforce HTTPS** in **Settings → Pages**. DNS changes may take time to propagate.