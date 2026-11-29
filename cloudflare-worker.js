// genesischemflow.com — subdomain router (Cloudflare Worker)
// Routes: genesischemflow.com/*  and  *.genesischemflow.com/*
//
// - genesischemflow.com            -> legacy site (same content Porkbun
//   hosting serves today, from the chemflo repo on GitHub Pages)
// - jason.genesischemflow.com      -> legacy site (dashboard reads ?pool=)
// - <customer>.genesischemflow.com -> the ChemFlow dashboard site
//   (chemflow-dashboards repo on GitHub Pages; index.html reads the
//   customer slug from the subdomain and the private token from ?pool=)
// - www -> 301 redirect to the apex
// app.genesischemflow.com is a DNS-only (grey cloud) record pointing at
// GitHub Pages, so it never reaches this Worker.
//
// Origins verified live 2026-11-29:
//   https://carterscott525-ai.github.io/chemflo/
//   https://carterscott525-ai.github.io/chemflow-dashboards/

const LEGACY = "https://carterscott525-ai.github.io/chemflo";
const DASHBOARDS = "https://carterscott525-ai.github.io/chemflow-dashboards";
const APEX = "genesischemflow.com";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();

    if (host === "www." + APEX) {
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }

    if (host === APEX) {
      return fetch(LEGACY + url.pathname + url.search);
    }

    if (host.endsWith("." + APEX)) {
      const label = host.slice(0, host.length - APEX.length - 1);
      // Only single-label subdomains are customer dashboards.
      if (!label || label.includes(".")) {
        return new Response("Not found", { status: 404 });
      }
      if (label === "app") {
        // Safety net only: app is DNS-only and should never arrive here.
        return fetch(request);
      }
      const base = label === "jason" ? LEGACY : DASHBOARDS;
      return fetch(base + url.pathname + url.search);
    }

    return fetch(request);
  },
};
