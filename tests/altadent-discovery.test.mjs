import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

const host = "https://altadent.dentalclinichub.com";
const base = "/assets/altadent-discovery/";
const booking = "https://app.iclosed.io/e/altadent/altadent-discovery-call";
const read = pathname => readFileSync(new URL(`..${pathname}`, import.meta.url));

for (const [slug, headline, version, duration] of [
  ["dental-crm-discovery", "Create a full patient journey in one CRM", "v26", "3:03"],
  ["treatment-conversion-discovery", "Turn more enquiries into treatment", "v25", "3:14"],
]) {
  test(`${slug} has the correct clinic-facing metadata and calendar`, () => {
    const html = read(`/${slug}/index.html`).toString();
    assert.ok(html.includes(headline));
    assert.ok(html.includes(`<link rel="canonical" href="${host}/${slug}">`));
    assert.ok(html.includes(`property="og:url" content="${host}/${slug}"`));
    assert.ok(html.includes(`property="og:image" content="${host}${base}share.jpg"`));
    assert.ok(html.includes('name="robots" content="noindex, follow"'));
    assert.equal(html.split(`href="${booking}"`).length - 1, 3);
    assert.doesNotMatch(html, /zcal\.co|altadent-overview(?:-v6)?\.mp4/);
    const hero = html.match(/<a class="hero-film overview-tile" href="([^"]+)"[^>]*>[\s\S]*?<\/a>\s*<div class="intro-actions">\s*<a class="hero-book" href="([^"]+)">Book your discovery call/);
    assert.ok(hero, "the film leads, with direct booking next");
    assert.equal(hero[1], `${base}altadent-overview-${version}.mp4`);
    assert.equal(hero[2], booking);
    assert.match(hero[0], /Watch what AltaDent does/);
    assert.ok(hero[0].includes(`<span class="film-time">${duration}</span>`));
    const transcript = Buffer.from(hero[0].match(/data-transcript="([^"]+)"/)[1], "base64").toString();
    assert.match(transcript, /Treatment plans are followed up/);
    assert.match(transcript, /Mamta, in an example follow-up video/);
    assert.match(transcript, /minutes max\. No enquiry goes left unattended\./);
    assert.match(transcript, /scaling processes and systems/);
    assert.match(transcript, /mystery call and a competitor report against five/);
    assert.doesNotMatch(transcript, /One clear picture/);
    if (slug === "dental-crm-discovery") {
      assert.doesNotMatch(transcript, /working dental clinics|end of the evening session|full published document/i);
      assert.match(transcript, /much more rapid service\.\s+Sim: All of the enquiries/);
      assert.match(transcript, /Stacey: Now we can make impactful decisions/);
      const conversionHtml = read("/treatment-conversion-discovery/index.html").toString();
      const conversionTranscript = Buffer.from(conversionHtml.match(/data-transcript="([^"]+)"/)[1], "base64").toString();
      assert.equal(transcript, conversionTranscript.replace(/^Stacey: So with the out-of-hours cover,[^\n]+\n\n/m, ""));
    }
    if (slug === "treatment-conversion-discovery") {
      assert.doesNotMatch(transcript, /We built AltaDent inside working dental clinics/);
      assert.match(transcript, /full team of remote trained treatment coordinators/);
      assert.match(transcript, /Dr Raj Juneja, Face Teeth Smile/);
      assert.match(transcript, /Dr Kaveet Patel, York House Dental Practice/);
      assert.doesNotMatch(transcript, /We’d give you our full team of remote TCOs|On-screen quotes from Abbey House Dental/);
    }
    const film = read(hero[1]);
    assert.equal(film.subarray(4, 8).toString(), "ftyp");
    assert.ok(film.length < 40_000_000, "keep the on-demand film within the web asset budget");
    assert.ok(film.indexOf("moov") < film.indexOf("mdat"), "video metadata comes before the media for fast startup");
    assert.ok(html.includes(`<div class="clip-foot" hidden><a href="${booking}">Book your discovery call`));
    assert.doesNotMatch(html, /made with viktor|data-viktor-badge|lovable/i);
  });

  test(`${slug} has distinct large watch and booking controls on phones`, () => {
    const html = read(`/${slug}/index.html`).toString();
    assert.match(html, /@media \(max-width: 639px\)\s*\{\s*\.variant\s*\{\s*--gutter:clamp\(20px,6\.15vw,28px\)/);
    assert.match(html, /class="overview-poster"[^>]+width="896" height="504"/);
    assert.ok(read(`${base}overview-poster.webp`).length < 45_000);
    const layout = read(`${base}discovery-layout.css`).toString();
    assert.match(html, /rel="stylesheet" href="\/assets\/altadent-discovery\/discovery-layout\.css"/);
    assert.match(layout, /grid-template-areas:"intro" "film" "actions"/);
    assert.match(layout, /\.hero-book\s*\{[^}]*min-height:54px/);
    if (slug === "treatment-conversion-discovery") assert.match(html, /\.trust-rail\{--visible-cards:2\.48/);
    assert.match(html, /\.clip-foot a\{min-height:48px\}/);
  });

  test(`${slug} serves three click-to-play testimonials from the site root`, () => {
    const html = read(`/${slug}/index.html`).toString();
    assert.ok(html.includes("Trusted by leading private clinics"));
    const logoPaths = Array.from(html.matchAll(/class="trust-logo" src="([^"]+)"/g), m => m[1]);
    if (slug === "treatment-conversion-discovery") {
      assert.match(html, /Systems for Dentists<\/strong><small>Availability to confirm/);
      assert.equal(new Set(logoPaths).size, 9);
      for (const path of logoPaths) {
        assert.ok(path.startsWith(`${base}integrations/`));
        assert.ok(read(path).length > 500);
      }
    } else {
      assert.equal(logoPaths.length, 0);
      assert.match(html, /data-person="amit"[^]*?class="proof-practice">Abbey House Dental/);
      assert.ok(html.indexOf('data-person="amit"') < html.indexOf('data-person="raj"'));
    }
    const clips = Array.from(html.matchAll(/class="video-tile" href="([^"]+)" data-captions=/g), m => m[1]).sort();
    assert.deepEqual(clips, ["amit", "lawrence", "raj"].map(who => `${base}${who}-testimonial.mp4`));
    for (const clip of clips) assert.equal(read(clip).subarray(4, 8).toString(), "ftyp");
    assert.match(html, /Watch Dr Raj Juneja, Face Teeth Smile/);
    assert.equal(html.match(/<blockquote>/g).length, 3);
    for (const practice of ["York House Dental Practice", "The Dentist Amsterdam", "Seren Dental"]) {
      assert.ok(html.includes(practice));
    }
    assert.match(html, /<video\b[^>]+preload="none"/);
    assert.doesNotMatch(html, /<iframe\b|<video\b[^>]+\bsrc=|<source\b[^>]+\.mp4/);
  });
}

test("the Dental CRM page leads with the full patient journey and explains what stays", () => {
  const html = read("/dental-crm-discovery/index.html").toString();
  assert.match(html, /<h1 id="hero-title">Create a full patient journey in one CRM<\/h1>/);
  assert.match(html, /class="hero-lede">Manage enquiries, patient messages and treatment follow-up in one place\./);
  assert.match(html, /Website and marketing enquiries land in your lead pipeline/);
  assert.match(html, /Reply to the patient and keep their messages with the enquiry/);
  assert.match(html, /You switch:<\/dt><dd>AltaDent replaces your CRM\./);
  assert.match(html, /You keep:<\/dt><dd>Practice software, online booking and marketing\./);
  assert.match(html, /<h3>What changes when you switch<\/h3>/);
  assert.doesNotMatch(read("/treatment-conversion-discovery/index.html").toString(), /Create a full patient journey from first enquiry/);
});

test("Treatment Conversion still explains the call before the journey", () => {
  for (const slug of ["treatment-conversion-discovery"]) {
    const html = read(`/${slug}/index.html`).toString();
    assert.match(html, /class="hero-book"[^>]*>Book your discovery call[^]*?<\/a>\s*<p class="hero-trust">[^]*?Trusted by leading private clinics<\/p>[^]*?<section class="call-preview"[^]*?<h2 id="call-title">What we’ll cover on the call<\/h2>[^]*?<section class="journey"[^]*?<section class="trust"[^]*?<h2 id="integration-title">Integrations and tools<\/h2>/);
    assert.equal(html.split("Trusted by leading private clinics").length - 1, 1);
  }
  const tco = read("/treatment-conversion-discovery/index.html").toString();
  assert.match(tco, /Keep your marketing\. Our remote treatment coordinators follow up by phone and WhatsApp, then book consultations/);
  assert.match(tco, /<h3>Where a remote coordinator fits<\/h3>/);
});

test("Dental CRM ships four always-readable journey stages and animates only selection", () => {
  const html = read("/dental-crm-discovery/index.html").toString();
  const journey = html.match(/<section class="journey"[^]*?<\/section>/)[0];
  assert.deepEqual(Array.from(journey.matchAll(/class="journey-step-title" id="journey-step-\d+">([^<]+)/g), m => m[1]),
    ["Enquiry", "Patient reply", "Consultation", "Treatment decision"]);
  assert.equal(journey.match(/class="journey-step-detail"/g).length, 4);
  assert.match(journey, /class="journey-state" role="status" hidden/);
  const script = [...html.matchAll(/<script>([^]*?)<\/script>/g)].at(-1)[1];
  assert.doesNotThrow(() => new Function(script));
  assert.match(script, /button\.addEventListener\('click', \(\) => select\(i\)\)/);
  assert.match(script, /aria-pressed/);
  assert.doesNotMatch(script, /setTimeout|setInterval|IntersectionObserver/);
  assert.match(html, /@media\(prefers-reduced-motion:no-preference\)\{\s*\.journey-step/);
  assert.doesNotMatch(read("/treatment-conversion-discovery/index.html").toString(), /journey-step-detail/);
});

test("Dental CRM moves from product to proof, call, switching FAQ and final booking", () => {
  const html = read("/dental-crm-discovery/index.html").toString();
  const stages = ["hero-title", "journey-title", "video-proof-title", "call-title", "faq-title", "close-title"];
  const positions = stages.map(id => html.indexOf(`id="${id}"`));
  assert.ok(positions.every((pos, i) => pos >= 0 && (!i || pos > positions[i-1])));
  const faq = html.match(/<section class="section faq"[^]*?<\/section>/)[0];
  assert.equal((faq.match(/<summary>/g) ?? []).length, 3);
  assert.match(faq, /You keep your practice management software, online booking and marketing/);
  assert.match(faq, /Your practice team owns follow-up/);
  assert.match(faq, /discuss optional cover/);
  assert.doesNotMatch(html, /altadent-overview-v14|\bevening report\b|\bnightly report\b|dentally|carestack|lovable/i);
});

for (const slug of ["dental-crm-discovery", "treatment-conversion-discovery", "dental-groups-discovery"]) {
  test(`${slug} transcribes both one-system clips in order before the mystery call offer`, () => {
    const html = read(`/${slug}/index.html`).toString();
    const transcript = Buffer.from(html.match(/data-transcript="([^"]+)"/)[1], "base64").toString();
    const mamta = transcript.indexOf("scaling processes and systems.\n\n");
    const sim = "scaling processes and systems.\n\nSim: And the idea is to build you a CRM that connects your marketing, your phone systems, your clinicians, and your staff all in one, built bespoke to you.";
    const amit = "Dr Amit Jilka: It connects with everything: your phone system, your dental system, your card machines. Everything is fed into kind of one system.";
    assert.ok(mamta >= 0);
    assert.ok(transcript.slice(mamta).startsWith(`${sim}\n\n${amit}\n\nSim: Now, what I’d like to do is offer you a mystery call`));
  });
}
