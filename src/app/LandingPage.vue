<script setup lang="ts">
/** The public "what is Cadre" page. Static: no store access, collects nothing. */
const repoUrl = 'https://github.com/oak-wildwood/cadre'
const docUrl = (path: string) => `${repoUrl}/blob/main/${path}`
const getCode = `git clone ${repoUrl}.git
cd cadre
npm ci`
const startLedger = 'npm run dev'
const startDemo = 'npm run demo'

const sections = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'set-up', label: 'Set it up' },
  { id: 'try-the-demo', label: 'Try the demo' },
  { id: 'security', label: 'Security' },
  { id: 'faq', label: 'Questions' },
]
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
      <nav class="toc" aria-label="On this page">
        <a v-for="s in sections" :key="s.id" :href="`#${s.id}`">{{ s.label }}</a>
      </nav>
    </header>

    <aside class="status" aria-labelledby="status-heading">
      <h2 id="status-heading">Stage: alpha</h2>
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

    <section id="how-it-works">
      <h2>How it works</h2>
      <ol class="steps">
        <li>
          <strong>You pick a passphrase.</strong> It's stretched into a key in your browser and
          never saved anywhere. Without it, nobody can read the ledger, including you.
        </li>
        <li>
          <strong>Every sensitive field is encrypted before it's saved.</strong> Names, email, phone
          and notes are stored as ciphertext inside your browser, on your computer.
        </li>
        <li>
          <strong>Search still works, exactly.</strong> Type a full name or email to find someone.
          Cadre matches a keyed fingerprint, never the plain text.
        </li>
        <li>
          <strong>Old records delete themselves.</strong> Give members an expiry date, or set a
          default for everyone. Expired records are removed for good.
        </li>
        <li>
          <strong>Exports are encrypted too.</strong> Back up or move the ledger as one file locked
          with its own passphrase.
        </li>
      </ol>
    </section>

    <section id="set-up">
      <h2>Set it up</h2>
      <p class="lead">
        For now Cadre runs from its source code on your own computer. A packaged release and a
        self-hosting guide come later.
      </p>
      <ol class="steps">
        <li>
          <strong>Install Node.js 22 and git.</strong> Get Node from
          <a href="https://nodejs.org">nodejs.org</a>, or run <code>nvm use</code> in the checkout
          if you use nvm.
        </li>
        <li>
          <strong>Get the code.</strong>
          <pre><code>{{ getCode }}</code></pre>
        </li>
        <li>
          <strong>Start it</strong> and open <code>http://localhost:5173/app.html</code>.
          <pre><code>{{ startLedger }}</code></pre>
        </li>
        <li>
          <strong>Create your ledger.</strong> Choose a passphrase of at least 15 characters. Write
          it down somewhere safe and offline: nobody can recover it for you.
        </li>
        <li>
          <strong>Set a retention default</strong> in Settings, for example 365 days, so records
          don't outlive their use.
        </li>
        <li>
          <strong>Make your first export</strong> in Settings and keep the file somewhere safe. It's
          your backup.
        </li>
      </ol>
      <p class="lead">Good habits:</p>
      <ul>
        <li>Use a browser profile just for Cadre, with no extensions installed.</li>
        <li>Open it at the same address in the same profile each time. That's where it lives.</li>
        <li>Press Lock when you step away, and close the browser before lending the device.</li>
      </ul>
    </section>

    <section id="try-the-demo">
      <h2>Try the demo</h2>
      <p class="lead">Want to look around first? After getting the code, run:</p>
      <pre><code>{{ startDemo }}</code></pre>
      <p>
        Your browser opens the ledger. Pick a passphrase, then load a sample roster of sixteen dead
        historical radicals and their adversaries, with fake contact details. The
        <a :href="docUrl('docs/demo.md')">demo walkthrough</a>
        covers search, expiry, Lock, export and import in about ten minutes. Use a separate browser
        profile from your real ledger.
      </p>
    </section>

    <section id="security">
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

    <section id="faq">
      <h2>Questions</h2>
      <details>
        <summary>Is there a hosted version I can sign up for?</summary>
        <p>
          No. A copy someone else serves could be changed to send them your passphrase, so Cadre is
          software you run yourself.
        </p>
      </details>
      <details>
        <summary>Where is my data stored?</summary>
        <p>
          In your browser's storage on your own computer, encrypted. Nothing leaves it unless you
          make an export.
        </p>
      </details>
      <details>
        <summary>Can several organizers share one ledger?</summary>
        <p>
          Not yet. Each browser holds its own ledger. You can hand someone an export, but that makes
          a separate copy. Shared access comes with the server in Phase 2.
        </p>
      </details>
      <details>
        <summary>What if I forget my passphrase?</summary>
        <p>
          The ledger can't be opened, by anyone. If you have an export and remember its passphrase,
          import it into a new ledger. That's why the export matters.
        </p>
      </details>
      <details>
        <summary>Can I use it on my phone?</summary>
        <p>
          It hasn't been measured on phones yet, and opening it may be slow there. Use a computer
          for now.
        </p>
      </details>
      <details>
        <summary>Does it cost anything?</summary>
        <p>
          No. Cadre is free and open source under the AGPL-3.0, and needs no paid service to run.
        </p>
      </details>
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
  max-width: 40rem;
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

.toc {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  margin-top: 2rem;
  font-size: 0.9375rem;
}

section[id] {
  scroll-margin-top: 1.5rem;
}

.steps {
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
  counter-reset: step;
}

.steps > li {
  position: relative;
  padding-left: 2.5rem;
  counter-increment: step;
}

.steps > li + li {
  margin-top: 1rem;
}

.steps > li::before {
  content: counter(step);
  position: absolute;
  left: 0;
  top: 0.1rem;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 999px;
  border: 1px solid var(--color-accent);
  color: var(--color-accent);
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.5rem;
  text-align: center;
}

.steps pre {
  margin: 0.6rem 0 0;
}

details {
  border-top: 1px solid var(--color-border);
  padding: 0.75rem 0;
}

details:last-of-type {
  border-bottom: 1px solid var(--color-border);
}

summary {
  cursor: pointer;
  font-weight: 600;
}

details p {
  margin-top: 0.5rem;
  color: var(--color-fg-muted);
}

:not(pre) > code {
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  background: color-mix(in srgb, var(--color-border) 35%, var(--color-bg));
  font-size: 0.875em;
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
