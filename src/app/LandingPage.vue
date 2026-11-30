<script setup lang="ts">
/** The public "what is Cadre" page. Static: no store access, collects nothing. */
const repoUrl = 'https://github.com/oak-wildwood/cadre'
const docUrl = (path: string) => `${repoUrl}/blob/main/${path}`
const tryCommands = `git clone ${repoUrl}.git
cd cadre
npm ci
npm run demo`
</script>

<template>
  <main class="landing">
    <header class="hero">
      <h1 tabindex="-1">Cadre</h1>
      <span class="mark" aria-hidden="true"></span>
      <p class="tagline">
        A self-hostable, local-first membership ledger for organizations whose member list gets
        people evicted, fired, deported or arrested if it leaks.
      </p>
    </header>

    <aside class="status" aria-labelledby="status-heading">
      <h2 id="status-heading">Status</h2>
      <p>
        <strong>Try it, but don't trust it with a real roster yet.</strong> The browser-only core
        (Phase 1) is built and tested. It hasn't had an outside security review, unlock time on
        Firefox, Safari and phones is unmeasured, and there is no server or sync. See the
        <a :href="docUrl('docs/roadmap.md')">roadmap</a>.
      </p>
    </aside>

    <section>
      <h2>What it is</h2>
      <p>
        Cadre stores member names, contact info, roles and notes. All of it is treated as sensitive:
        encrypted before it reaches storage, and deleted on a schedule you choose. There is no Cadre
        company and no hosted service. You run it yourself, and nobody else holds your data or the
        keys to read it.
      </p>
    </section>

    <section>
      <h2>Who it's for</h2>
      <ul>
        <li>Mutual aid groups</li>
        <li>Tenant unions</li>
        <li>Organizing committees</li>
        <li>Small newsrooms</li>
      </ul>
      <p>
        Any small organization whose member list is dangerous in the wrong hands, kept today in a
        spreadsheet or someone's phone. It's built for the one or two organizers who keep the list.
      </p>
    </section>

    <section>
      <h2>What works today</h2>
      <p class="lead">In one browser, on your own computer. Nothing is sent anywhere.</p>
      <ul>
        <li>A ledger locked by a passphrase that is never stored anywhere.</li>
        <li>Names, email, phone and notes encrypted field by field before they're saved.</li>
        <li>Exact-match search by name or email, without storing either in the clear.</li>
        <li>Expiry dates per member, and an org default. Expired records are deleted for good.</li>
        <li>Encrypted export and import, protected by a passphrase of its own.</li>
        <li>A Lock button that drops the keys and the decrypted list.</li>
      </ul>
    </section>

    <section>
      <h2>Try the demo</h2>
      <p class="lead">
        There's no hosted copy: the ledger runs from your own checkout. You need Node.js 22 and git.
      </p>
      <pre><code>{{ tryCommands }}</code></pre>
      <p>
        Your browser opens the ledger. Pick a passphrase, then load a sample roster of sixteen dead
        historical radicals and their adversaries, with fake contact details. The
        <a :href="docUrl('docs/demo.md')">demo walkthrough</a>
        covers search, expiry, Lock, export and import in about ten minutes.
      </p>
    </section>

    <section>
      <h2>Security in plain words</h2>
      <p class="lead">It protects against:</p>
      <ul>
        <li>A stolen laptop or copied browser profile: without the passphrase, it's ciphertext.</li>
        <li>A leaked export file: it has its own passphrase.</li>
        <li>Keeping data longer than you need it.</li>
      </ul>
      <p class="lead">It does not protect against:</p>
      <ul>
        <li>A weak or reused passphrase.</li>
        <li>Malware, or browser extensions that can read the page.</li>
        <li>Being forced to unlock it.</li>
        <li>Copies made outside Cadre, such as screenshots or old exports.</li>
        <li>Metadata about who talks to whom. Use Signal and Tor for that.</li>
      </ul>
      <p>
        The <a :href="docUrl('docs/threat-model.md')">threat model</a> says which protections are
        built and which are planned, and why.
      </p>
    </section>

    <section>
      <h2>Limitations</h2>
      <ul>
        <li>Browser only, one operator per browser. No server, sync or shared access yet.</li>
        <li>A forgotten passphrase means the data is gone, by design. Keep an export.</li>
        <li>Clearing the browser's site data deletes the ledger. Keep an export.</li>
        <li>You can't change the passphrase yet.</li>
        <li>Search matches whole names and emails only.</li>
        <li>How long unlocking takes on Firefox, Safari and low-end phones isn't measured yet.</li>
        <li>No outside security review, and no self-hosting guide yet.</li>
      </ul>
    </section>

    <section>
      <h2>Learn more</h2>
      <ul>
        <li><a :href="repoUrl">Source code</a> (AGPL-3.0)</li>
        <li><a :href="`${repoUrl}#readme`">README</a></li>
        <li><a :href="docUrl('docs/threat-model.md')">Threat model</a></li>
        <li><a :href="docUrl('docs/roadmap.md')">Roadmap</a></li>
        <li><a :href="docUrl('docs/dev.md')">Developer setup</a></li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.landing {
  max-width: 36rem;
  margin: 0 auto;
  padding: 4.5rem 1.5rem 6rem;
}

.hero {
  margin-bottom: 3rem;
}

h1 {
  margin: 0;
  font-size: clamp(2.75rem, 5vw + 1.25rem, 4.25rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--color-fg);
}

.mark {
  display: block;
  width: 2.75rem;
  height: 3px;
  margin: 1.5rem 0;
  border-radius: 999px;
  background: var(--color-accent);
}

.tagline {
  margin: 0;
  max-width: 34ch;
  font-size: 1.1875rem;
  color: var(--color-fg-muted);
}

section {
  margin-top: 3rem;
}

h2 {
  margin: 0 0 1rem;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-accent);
}

p {
  margin: 0;
}

p + ul,
ul + p {
  margin-top: 1rem;
}

.lead {
  margin-bottom: 0.75rem;
  color: var(--color-fg-muted);
}

.status {
  margin-top: 0;
  padding: 1rem 1.25rem;
  border: 1px solid var(--color-border);
  border-left: 3px solid var(--color-accent);
  border-radius: 6px;
}

.status h2 {
  margin-bottom: 0.5rem;
}

pre {
  margin: 0 0 1rem;
  padding: 1rem 1.25rem;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: color-mix(in srgb, var(--color-border) 35%, var(--color-bg));
  font-size: 0.9375rem;
  line-height: 1.5;
}

code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

ul {
  margin: 0 0 1rem;
  padding-left: 1.25rem;
}

li + li {
  margin-top: 0.35rem;
}

a {
  color: var(--color-accent);
  text-decoration-color: color-mix(in srgb, var(--color-accent) 45%, transparent);
  text-underline-offset: 3px;
  transition:
    color 0.15s ease,
    text-decoration-color 0.15s ease;
}

a:hover {
  color: var(--color-accent-strong);
  text-decoration-color: var(--color-accent-strong);
}
</style>
