const app = document.getElementById("app");

const icons = {
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  agent: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  automation: '<path d="M12 3v4m0 10v4M3 12h4m10 0h4"/><circle cx="12" cy="12" r="4"/>',
  back: '<path d="m15 18-6-6 6-6"/><path d="M20 12H9"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  bolt: '<path d="m13 2-3 9h7L11 22l2-9H6z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  close: '<path d="m18 6-12 12M6 6l12 12"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M16 8.5c-.7-.8-1.7-1.2-3-1.2-1.7 0-2.8.8-2.8 2s1 1.8 3 2.2 3 1 3 2.4-1.2 2.4-3 2.4c-1.3 0-2.5-.5-3.3-1.5M12.5 5.5v13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  device: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
  external: '<path d="M14 3h7v7m0-7L10 14"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 4"/><path d="M12 17.5h.01"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  logout: '<path d="M10 17l5-5-5-5m5 5H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
  memory: '<path d="M9 3H5v4H3v4h2v4H3v4h2v2h4v-2h6v2h4v-4h2v-4h-2V9h2V5h-2V3h-4v2H9z"/><path d="M9 10h6v5H9z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  plus: '<path d="M12 5v14m-7-7h14"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/>',
  shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  sparkle: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2z"/><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2z"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h.01"/><path d="M6 5V4a2 2 0 0 1 2-2h9"/>',
  world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'
};

const navigation = [
  { section: "Workspace", items: [
    ["overview", "Overview", "grid"],
    ["agent", "My AI Agent", "agent"],
    ["automations", "Automations", "automation"],
    ["devices", "Devices", "device"]
  ]},
  { section: "Economy", items: [
    ["wallet", "Wallet", "wallet"],
    ["transactions", "Transactions", "activity"],
    ["connections", "Connections", "world"],
    ["marketplace", "Agent Marketplace", "sparkle"]
  ]},
  { section: "Network", items: [
    ["explorer", "Blockchain Explorer", "grid"]
  ]},
  { section: "Account", items: [
    ["security", "Security", "shield"],
    ["settings", "Settings", "settings"]
  ]}
];

const state = {
  route: routeFromHash(),
  authMode: "create",
  onboardingStep: 1,
  agentName: "Ari",
  avatar: "✦",
  messages: [],
  automations: [],
  mobileOpen: false
};

function icon(name, className = "") {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.sparkle}</svg>`;
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function routeFromHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [route] = raw.split("?");
  return route || "home";
}

function navigate(route) {
  state.mobileOpen = false;
  location.hash = `/${route}`;
}

function pill(text, cls = "") {
  return `<span class="pill ${cls}">${text}</span>`;
}

function button(text, route, cls = "button-primary", iconName = "") {
  return `<a class="button ${cls}" href="#/${route}">${iconName ? icon(iconName) : ""}${text}</a>`;
}

function previewBanner(text = "Preview environment. No account, agent, wallet, connector, or network RPC is provisioned. Actions shown here are not sent to external services.") {
  return `<div class="preview-banner" role="note">${icon("help")}<span><strong>PREVIEW ONLY</strong> · ${text}</span></div>`;
}

function renderLanding() {
  return `
    <div class="marketing">
      <header class="marketing-nav">
        <a class="brand" href="#/" aria-label="Veyra Network home">
          <span class="brand-mark">${icon("sparkle")}</span>
          <span class="brand-name">VEYRA <span>NETWORK</span></span>
        </a>
        <nav class="marketing-links" id="marketing-links" aria-label="Main navigation">
          <a href="#features">Platform</a><a href="#security">Security</a><a href="#developers">Developers</a>
        </nav>
        <div class="marketing-actions">
          <a class="button button-secondary" href="#/auth">Sign in</a>
          <a class="button button-primary" href="#/auth?mode=create">Create account</a>
          <button class="icon-button nav-mobile-toggle" type="button" aria-label="Open navigation" data-action="marketing-menu">${icon("menu")}</button>
        </div>
      </header>
      <main id="main">
        <section class="hero" aria-labelledby="hero-title">
          <div class="hero-copy">
            <div class="eyebrow">INTELLIGENCE. OWNERSHIP. AUTONOMY.</div>
            <h1 id="hero-title">Your AI.<br>Your Assets.<br><span>Your Digital World.</span></h1>
            <p>Meet the blockchain built for autonomous intelligence. Create your personal AI agent, connect your digital world and automate what matters.</p>
            <div class="hero-ctas">
              <a class="button button-primary" href="#/auth?mode=create">Create your account ${icon("arrow")}</a>
              <a class="button button-secondary" href="#/overview">Explore Veyra Network</a>
            </div>
            <div class="hero-note">${icon("shield")} Self-custody by design <span>·</span> Permission-first automation</div>
          </div>
          <div class="hero-art" aria-label="Abstract Veyra agent identity artwork">
            <div class="orbit"></div><div class="orbit orbit-two"></div><div class="orbit orbit-three"></div>
            <span class="orbit-node one"></span><span class="orbit-node two"></span><span class="orbit-node three"></span>
            <div class="agent-orb"><span class="orb-glyph">V</span></div>
            <div class="orb-chip">Personal intelligence layer</div>
            <div class="orb-label"><span class="dot"></span> Agent runtime · preview</div>
          </div>
        </section>

        <section class="section" id="features">
          <div class="section-heading">
            <div class="eyebrow">ONE INTELLIGENT ECOSYSTEM</div>
            <h2>Built around you.<br><span class="accent">Designed for agency.</span></h2>
            <p>A personal intelligence layer, a purpose-built network, and a clear permission boundary between intent and action.</p>
          </div>
          <div class="feature-grid">
            ${feature("agent", "Your personal agent", "A conversational workspace for plans, tools and preferences—with approval before sensitive actions.")}
            ${feature("wallet", "An economy with guardrails", "Agent-native payments are designed around user-set limits, destination controls and explicit approvals.")}
            ${feature("world", "A network for agents", "Purpose-built chain infrastructure for identities, permissions and verifiable coordination.")}
            ${feature("automation", "Automations you control", "Turn a request into a schedule or workflow, review every permission and pause it instantly.")}
            ${feature("device", "Connected on your terms", "Companion clients are intended to use native operating-system permissions—not bypass them.")}
            ${feature("shield", "Security is the foundation", "Scoped access, transaction signing and revocation are core product primitives, not add-ons.")}
          </div>
        </section>

        <section class="section" id="security">
          <div class="security-band">
            <div>
              <div class="eyebrow">A HUMAN IN CONTROL</div>
              <h2>Autonomy, with boundaries.</h2>
              <p>Veyra is being built around explicit permissions. Agents should explain a sensitive action, wait for approval and honor limits. Connected accounts and private keys should never become unrestricted agent credentials.</p>
              <a class="text-link small" href="#/security">Explore the security preview ${icon("arrow")}</a>
            </div>
            <div class="security-points">
              <div class="security-point">${icon("check")} Action-specific approval for sensitive tasks</div>
              <div class="security-point">${icon("check")} Spending and destination limits</div>
              <div class="security-point">${icon("check")} Immediate revocation and agent pause controls</div>
              <div class="security-point">${icon("check")} No seed phrase collection—ever</div>
            </div>
          </div>
        </section>

        <section class="section" id="developers">
          <div class="section-heading">
            <div class="eyebrow">OPEN BY DESIGN</div>
            <h2>Infrastructure for a new kind of software.</h2>
            <p>Veyra’s chain and developer interfaces are under active development. Public testnet endpoints, SDKs and production integrations are not available in this preview.</p>
          </div>
          <div class="integration-strip" aria-label="Planned integration categories">
            <span>Designed to connect with</span>
            <span class="integration-name">WALLETS</span><span class="integration-name">DEVICES</span>
            <span class="integration-name">AI AGENTS</span><span class="integration-name">OPEN APIS</span>
            <span class="integration-name">SMART CONTRACTS</span>
          </div>
        </section>

        <section class="section">
          <div class="cta-panel">
            <div class="eyebrow" style="justify-content:center">A MORE PERSONAL INTERNET</div>
            <h2>Meet your intelligence layer.</h2>
            <p>Explore the Veyra product preview. No wallet or deposit required.</p>
            <a class="button button-primary" href="#/auth?mode=create">Create your account ${icon("arrow")}</a>
          </div>
        </section>
      </main>
      <footer class="marketing-footer">
        <a class="brand" href="#/" aria-label="Veyra Network home"><span class="brand-mark">${icon("sparkle")}</span><span class="brand-name">VEYRA <span>NETWORK</span></span></a>
        <span>© 2026 VEYRA NETWORK · INTELLIGENCE. OWNERSHIP. AUTONOMY.</span>
        <nav class="footer-links" aria-label="Footer navigation">
          <a href="#/explorer">Explorer preview</a><a href="#/agent">Agent preview</a><a href="https://github.com/odakibrandon-eng/agentic-ai-blockchain-ecosystem" target="_blank" rel="noreferrer">Source repository ${icon("external")}</a>
        </nav>
      </footer>
    </div>`;
}

function feature(iconName, title, copy) {
  return `<article class="feature-card"><div class="feature-icon">${icon(iconName)}</div><h3>${title}</h3><p>${copy}</p></article>`;
}

function renderAuth() {
  const create = state.authMode !== "signin";
  return `
    <main id="main" class="center-stage">
      <section class="auth-wrap" aria-label="${create ? "Create your Veyra account" : "Sign in to Veyra"}">
        <aside class="auth-aside">
          <a class="brand" href="#/"><span class="brand-mark">${icon("sparkle")}</span><span class="brand-name">VEYRA <span>NETWORK</span></span></a>
          <div class="auth-aside-copy"><div class="eyebrow">YOUR DIGITAL WORLD, REIMAGINED</div><h1>Intelligence that belongs to you.</h1><p>Your agent, your permissions, your keys. A more personal way to work with the digital world.</p></div>
          <div class="small muted">Intelligence. Ownership. Autonomy.</div>
        </aside>
        <div class="auth-main">
          <div class="auth-content">
            <a class="auth-back" href="#/">${icon("back")} Back to Veyra</a>
            <h2>${create ? "Create your account" : "Welcome back"}</h2>
            <p>${create ? "Choose an authentication method. Sign-in providers are not connected in this preview." : "Authentication is not connected in this preview. No account session can be created."}</p>
            <div class="auth-providers">
              <button class="auth-provider" type="button" data-action="auth-provider" data-provider="Google"><span aria-hidden="true">G</span> Continue with Google</button>
              <button class="auth-provider" type="button" data-action="auth-provider" data-provider="Apple"><span aria-hidden="true">●</span> Continue with Apple</button>
              <button class="auth-provider" type="button" data-action="wallet-auth">${icon("wallet")} Connect existing crypto wallet</button>
            </div>
            <div class="auth-divider">OR CONTINUE WITH EMAIL</div>
            <form data-form="email-auth">
              <div class="field"><label for="auth-email">Email address</label><input id="auth-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>
              <button class="button button-primary button-full" style="margin-top:12px" type="submit">Continue with email ${icon("arrow")}</button>
            </form>
            <p class="auth-feedback" id="auth-feedback" role="status" aria-live="polite"></p>
            <div class="auth-note">Preview only: OAuth, wallet signatures and email authentication are not configured. Do not enter a password or seed phrase. This form does not send or store your email.</div>
            <p class="small muted" style="margin:18px 0 0">${create ? "Already have an account?" : "New to Veyra?"} <a class="text-link" href="#/auth?mode=${create ? "signin" : "create"}">${create ? "Sign in" : "Create account"}</a></p>
            <div class="divider" style="margin:20px 0"></div>
            <a class="button button-quiet button-full" href="#/onboarding" style="margin-bottom:9px">Preview onboarding · no account created</a>
            <a class="button button-secondary button-full" href="#/overview">Explore the demo workspace ${icon("arrow")}</a>
          </div>
        </div>
      </section>
    </main>`;
}

function renderOnboarding() {
  const step = state.onboardingStep;
  const progress = Array.from({ length: 5 }, (_, i) => `<span class="${i < step ? "active" : ""}"></span>`).join("");
  let content = "";
  if (step === 1) {
    content = `<div class="welcome-graphic">V</div><div class="eyebrow">WELCOME TO VEYRA</div><h1>Your personal intelligence starts here.</h1><p>Set up a preview of your personal agent workspace. In this build, no account, wallet, identity or encrypted memory is actually provisioned.</p><div class="onboard-actions"><a class="button button-quiet" href="#/overview">Skip for now</a><button class="button button-primary" type="button" data-action="onboard-next">Get started ${icon("arrow")}</button></div>`;
  } else if (step === 2) {
    content = `<div class="eyebrow">STEP 02 · MAKE IT YOURS</div><h1>Name your agent.</h1><p>This name and avatar are held in this browser session only. They are not registered on a chain or sent to a service.</p><form data-form="agent-setup"><div class="field"><label for="agent-name">Agent name</label><input id="agent-name" name="agentName" maxlength="32" value="${esc(state.agentName)}" autocomplete="off" required></div><div class="field" style="margin-top:18px"><span class="small muted">Choose an avatar</span><div class="avatar-options" role="group" aria-label="Agent avatar">${["✦", "◈", "◉", "✧", "⌘"].map((item) => `<button class="avatar-option" type="button" aria-label="Choose ${item}" aria-pressed="${state.avatar === item}" data-action="avatar" data-avatar="${item}">${item}</button>`).join("")}</div></div><div class="onboard-actions"><button class="button button-quiet" type="button" data-action="onboard-back">Back</button><button class="button button-primary" type="submit">Continue ${icon("arrow")}</button></div></form>`;
  } else if (step === 3) {
    content = `<div class="eyebrow">STEP 03 · YOUR WORKSPACE</div><h1>A foundation with clear boundaries.</h1><p>These are the capabilities the platform is designed to provision after secure registration. This preview creates none of them.</p><div class="setup-list"><div class="setup-item"><span>◇</span> Decentralized agent identity <span class="pill pill-demo" style="margin-left:auto">NOT PROVISIONED</span></div><div class="setup-item"><span>◇</span> Encrypted memory space <span class="pill pill-demo" style="margin-left:auto">NOT PROVISIONED</span></div><div class="setup-item"><span>◇</span> Personal wallet infrastructure <span class="pill pill-demo" style="margin-left:auto">NOT PROVISIONED</span></div><div class="setup-item"><span>◇</span> Default spending and access policy <span class="pill pill-demo" style="margin-left:auto">NOT PROVISIONED</span></div></div><div class="auth-note">No wallet keys, secrets or personal data are generated or stored by this frontend.</div><div class="onboard-actions"><button class="button button-quiet" type="button" data-action="onboard-back">Back</button><button class="button button-primary" type="button" data-action="onboard-next">Continue ${icon("arrow")}</button></div>`;
  } else if (step === 4) {
    content = `<div class="eyebrow">STEP 04 · SAY HELLO</div><h1>Meet ${esc(state.agentName)}.</h1><p>Try the conversational interface. Prompts stay in this browser session and are not processed by an AI service.</p><div class="chat-thread"><div class="chat-msg">${esc(state.agentName)} is ready for a preview. I can show how plans and permission checks will appear—but I can’t execute tasks in this build.<small>Preview agent · not connected</small></div></div><form data-form="onboard-chat"><div class="field"><label for="intro-prompt">Send a preview prompt</label><input id="intro-prompt" name="prompt" placeholder="What can you help me with?" maxlength="240" required></div><p class="form-notice" id="chat-feedback" role="status"></p><div class="onboard-actions"><button class="button button-quiet" type="button" data-action="onboard-back">Back</button><button class="button button-primary" type="submit">Show preview ${icon("arrow")}</button></div></form>`;
  } else {
    content = `<div class="eyebrow">STEP 05 · CONNECT IF YOU CHOOSE</div><h1>Your setup, your choice.</h1><p>Connections are optional. No integrations are configured, and you can explore without connecting a device or depositing funds.</p><div class="setup-list"><div class="setup-item"><span>○</span> Device permissions <span class="pill pill-off" style="margin-left:auto">NOT CONNECTED</span></div><div class="setup-item"><span>○</span> Wallet and financial providers <span class="pill pill-off" style="margin-left:auto">NOT CONNECTED</span></div><div class="setup-item"><span>○</span> Email and calendar tools <span class="pill pill-off" style="margin-left:auto">NOT CONNECTED</span></div></div><div class="onboard-actions"><button class="button button-quiet" type="button" data-action="onboard-back">Back</button><a class="button button-primary" href="#/overview">Open preview workspace ${icon("arrow")}</a></div>`;
  }
  return `<main id="main" class="center-stage"><section class="onboard-card" aria-labelledby="onboard-title"><a class="brand" href="#/" style="margin-bottom:20px"><span class="brand-mark">${icon("sparkle")}</span><span class="brand-name">VEYRA <span>NETWORK</span></span></a><div class="onboard-progress" aria-label="Step ${step} of 5">${progress}</div><div id="onboard-content">${content}</div><div class="auth-note" style="margin-top:22px">DEMO PREVIEW · no account or services are created</div></section></main>`;
}

function sidebar(route) {
  return `<aside class="sidebar ${state.mobileOpen ? "open" : ""}" id="sidebar">
    <a class="brand" href="#/" aria-label="Veyra Network home"><span class="brand-mark">${icon("sparkle")}</span><span class="brand-name">VEYRA <span>NETWORK</span></span></a>
    <nav class="sidebar-nav" aria-label="Workspace navigation">
      ${navigation.map((group) => `<div class="nav-section-title">${group.section}</div>${group.items.map(([id, label, iconName]) => `<a class="nav-item ${route === id ? "active" : ""}" ${route === id ? 'aria-current="page"' : ""} href="#/${id}"><span class="nav-icon">${icon(iconName)}</span>${label}</a>`).join("")}`).join("")}
    </nav>
    <div class="sidebar-bottom"><div class="network-mini"><div class="row"><span class="dot" style="color:var(--amber)"></span><strong>Network preview</strong><span class="pill pill-demo" style="margin-left:auto">OFFLINE</span></div><p>No chain RPC configured. Network data and transaction submission are unavailable.</p></div></div>
  </aside>`;
}

function appShell(route, content) {
  const title = navigation.flatMap((group) => group.items).find((item) => item[0] === route)?.[1] || "Overview";
  return `<div class="app-shell">
    ${sidebar(route)}
    <button class="mobile-overlay ${state.mobileOpen ? "show" : ""}" type="button" aria-label="Close navigation" data-action="close-mobile"></button>
    <div class="workspace">
      <header class="topbar">
        <div class="topbar-left"><button class="icon-button nav-mobile-toggle" type="button" aria-label="Open workspace menu" data-action="workspace-menu">${icon("menu")}</button><a class="brand topbar-mobile-brand" href="#/"><span class="brand-mark">${icon("sparkle")}</span><span class="brand-name">VEYRA <span>NETWORK</span></span></a><span class="crumb">${title}</span></div>
        <div class="topbar-actions">${pill("DEMO PREVIEW", "pill-demo")}<button class="icon-button" type="button" aria-label="Notifications">${icon("bell")}</button><a class="topbar-user" href="#/settings"><span class="user-avatar">V</span><span>Preview account</span></a></div>
      </header>
      <main class="main-content" id="main">${previewBanner()}${content}</main>
    </div>
    <div class="toast-region" id="toast-region" aria-live="polite" aria-atomic="true"></div>
  </div>`;
}

function pageHeader(title, description, actions = "") {
  return `<header class="page-header"><div><div class="overline">VEYRA WORKSPACE</div><h1>${title}</h1><p>${description}</p></div><div class="page-header-actions">${actions}</div></header>`;
}

function metric(label, value, note, spark = false) {
  return `<article class="panel"><div class="metric-label">${label}</div><div class="row"><div class="metric-value">${value}</div>${spark ? `<svg class="metric-spark" viewBox="0 0 56 22" fill="none" aria-hidden="true"><path d="M1 17 10 13l8 3 10-10 8 5 9-7 10 2" stroke="currentColor" stroke-width="1.5"/><path d="M1 21h54" stroke="currentColor" stroke-opacity=".15"/></svg>` : ""}</div><div class="metric-foot">${note}</div></article>`;
}

function renderOverview() {
  const actions = `<a class="button button-secondary" href="#/agent">${icon("agent")} Open agent</a><a class="button button-primary" href="#/onboarding">${icon("plus")} Set up workspace</a>`;
  return `${pageHeader("Your digital world, at a glance.", "A preview workspace. Connect real services only after authentication, policy controls and live integrations are available.", actions)}
    <div class="grid grid-4" style="margin-bottom:13px">
      ${metric("Agent status", "Not active", "No agent runtime connected")}
      ${metric("Wallet balance", "—", "Connect a testnet wallet to view")}
      ${metric("Automations", String(state.automations.length), "Drafts are local preview state")}
      ${metric("Connections", "0", "No providers connected")}
    </div>
    <div class="grid grid-2">
      <section class="panel agent-card"><div class="row-between"><span class="agent-mark">${esc(state.avatar)}</span>${pill("NOT PROVISIONED", "pill-demo")}</div><h2>${esc(state.agentName)} · Personal Agent</h2><p>No identity, encrypted memory or agent execution service is provisioned in this preview.</p><div class="row wrap" style="margin-top:17px"><a class="button button-quiet" href="#/agent">Explore agent workspace ${icon("arrow")}</a><a class="button button-quiet" href="#/onboarding">Onboarding preview</a></div></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Agent activity</h2><p class="panel-subtitle">Live execution events from your agent</p></div>${pill("NO RUNTIME", "pill-off")}</div><div class="empty-state"><div><div class="empty-icon">${icon("activity")}</div><h3>No activity yet</h3><p>There is no connected agent runtime. Preview prompts will not run or create activity events.</p><a class="text-link small" href="#/agent">View agent workspace ${icon("arrow")}</a></div></div></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Wallet overview</h2><p class="panel-subtitle">A testnet wallet appears here when one is connected</p></div>${pill("NO WALLET", "pill-off")}</div><div class="empty-state"><div><div class="empty-icon">${icon("wallet")}</div><h3>No wallet connected</h3><p>No balances or transaction history are being fetched in this preview.</p><a class="text-link small" href="#/wallet">Explore wallet preview ${icon("arrow")}</a></div></div></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Automations</h2><p class="panel-subtitle">Draft ideas for future workflows</p></div><a class="text-link small" href="#/automations">View all ${icon("arrow")}</a></div>${state.automations.length ? automationRows() : `<div class="empty-state"><div><div class="empty-icon">${icon("automation")}</div><h3>No automations</h3><p>Create a local draft to explore the builder. Drafts are not scheduled or executed.</p><a class="text-link small" href="#/automations">Open automation centre ${icon("arrow")}</a></div></div>`}</section>
    </div>`;
}

function renderAgent() {
  return `${pageHeader("Your AI agent", "A conversational workspace to review intent, plans and permissions. This preview is not connected to an AI model or tool runtime.", `<a class="button button-secondary" href="#/security">${icon("shield")} Permissions</a>`)}
    <div class="grid grid-3">
      <section class="panel col-span-2"><div class="panel-header"><div><h2 class="panel-title">Conversation</h2><p class="panel-subtitle">Your messages remain in this browser tab and are not sent to an AI service.</p></div>${pill("OFFLINE PREVIEW", "pill-demo")}</div>
        <div class="chat-thread" id="chat-thread"><div class="chat-msg">${esc(state.agentName)} is not connected to an AI runtime. You can try the interface; your prompt will be shown as an unsent local draft.<small>Preview agent · no task execution</small></div>${state.messages.map((message) => `<div class="chat-msg user">${esc(message)}<small>Local draft · not sent</small></div>`).join("")}</div>
        <form data-form="agent-command"><div class="command-box"><label class="sr-only" for="agent-command-input">Message your preview agent</label><textarea id="agent-command-input" name="prompt" maxlength="500" placeholder="Ask your agent to help with something…" required></textarea><div class="command-footer"><span>↳ Local preview only · no external request</span><button class="button button-primary" type="submit">Add draft ${icon("send")}</button></div></div></form>
        <p class="form-notice" id="agent-feedback" role="status"></p>
      </section>
      <aside class="stack">
        <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Agent status</h2><p class="panel-subtitle">Runtime health</p></div>${pill("OFFLINE", "pill-off")}</div><div class="row"><span class="agent-mark">${esc(state.avatar)}</span><div><strong class="small">${esc(state.agentName)}</strong><div class="tiny muted">Identity not registered</div></div></div><div class="divider" style="margin:15px 0"></div><div class="check-list"><div class="check-item"><span class="check-state">—</span> Agent identity <span class="subtle">not provisioned</span></div><div class="check-item"><span class="check-state">—</span> Encrypted memory <span class="subtle">not connected</span></div><div class="check-item"><span class="check-state">—</span> Tool runtime <span class="subtle">not connected</span></div></div></section>
        <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Plan preview</h2><p class="panel-subtitle">A safe task flow will be visible before execution</p></div></div><div class="setup-list"><div class="setup-item"><span>01</span> Understand intent</div><div class="setup-item"><span>02</span> Check permissions</div><div class="setup-item"><span>03</span> Request approval if needed</div><div class="setup-item"><span>04</span> Execute and verify</div></div><p class="tiny muted">Illustrative flow only. No task is running.</p></section>
        <section class="panel"><div class="panel-header"><h2 class="panel-title">Memory management</h2>${pill("NOT CREATED", "pill-off")}</div><p class="small muted">Memory controls will be available when encrypted storage is implemented.</p><button class="button button-quiet" type="button" data-action="not-ready" data-feature="Memory management">${icon("memory")} Review memory settings</button></section>
      </aside>
    </div>`;
}

function automationRows() {
  return `<div class="demo-list">${state.automations.map((item, index) => `<div class="demo-row"><div><strong>${esc(item.title)}</strong><small>${esc(item.trigger)} · local draft ${index + 1}</small></div>${pill("DRAFT", "pill-demo")}</div>`).join("")}</div>`;
}

function renderAutomations() {
  return `${pageHeader("Automation centre", "Design a workflow and review its permissions. Scheduling and execution are not connected in this preview.", `<span class="pill pill-demo">DRAFTS ONLY</span>`)}
    <div class="grid grid-2">
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Create an automation</h2><p class="panel-subtitle">A local draft only—not scheduled or run.</p></div>${icon("automation")}</div>
        <form data-form="automation">
          <div class="form-grid">
            <div class="field wide"><label for="automation-name">What should it do?</label><input id="automation-name" name="title" maxlength="80" placeholder="Send me a weekly portfolio summary" required></div>
            <div class="field"><label for="automation-trigger">Trigger</label><select id="automation-trigger" name="trigger"><option>On a schedule</option><option>When an event occurs</option><option>When a condition is met</option><option>Manual run</option></select></div>
            <div class="field"><label for="automation-frequency">Frequency</label><select id="automation-frequency" name="frequency"><option>Weekly</option><option>Daily</option><option>Monthly</option><option>Once</option></select></div>
            <div class="field wide"><label for="automation-permissions">Permissions needed (preview)</label><select id="automation-permissions" name="permission"><option>Read-only information</option><option>Notifications only</option><option>Financial action (approval required)</option><option>Device access (not connected)</option></select></div>
          </div>
          <div class="form-actions"><button class="button button-primary" type="submit">${icon("plus")} Save local draft</button><span class="tiny muted">No scheduler or connected tools</span></div><p class="form-notice" id="automation-feedback" role="status"></p>
        </form>
      </section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Workflow preview</h2><p class="panel-subtitle">Review the shape of an automation before it can run</p></div>${pill("NOT ACTIVE", "pill-off")}</div><div class="setup-list"><div class="setup-item"><span>01</span> Trigger <span class="subtle" style="margin-left:auto">user-defined event</span></div><div class="setup-item"><span>02</span> Condition <span class="subtle" style="margin-left:auto">evaluated by policy</span></div><div class="setup-item"><span>03</span> Approval gate <span class="subtle" style="margin-left:auto">before sensitive action</span></div><div class="setup-item"><span>04</span> Action <span class="subtle" style="margin-left:auto">allowlisted tools only</span></div></div><p class="tiny muted">This is an explanatory preview—not an automation engine.</p></section>
      <section class="panel col-span-2"><div class="panel-header"><div><h2 class="panel-title">Your automation drafts</h2><p class="panel-subtitle">${state.automations.length} draft${state.automations.length === 1 ? "" : "s"} in this browser session</p></div></div>${state.automations.length ? automationRows() : `<div class="empty-state"><div><div class="empty-icon">${icon("automation")}</div><h3>No drafts yet</h3><p>Use the builder to create a local-only automation draft.</p></div></div>`}</section>
    </div>`;
}

function renderDevices() {
  const devices = [
    ["Android", "Permission-based companion app", "device"],
    ["iOS", "Permission-based companion app", "device"],
    ["Desktop", "Windows, macOS and Linux", "settings"],
    ["Smart devices", "Supported devices only", "world"]
  ];
  return `${pageHeader("Connected devices", "Manage companion clients and permissions. This preview has no device companion or device-access service.", `<span class="pill pill-off">0 CONNECTED</span>`)}
    <div class="grid grid-2">${devices.map(([name, text, glyph]) => `<section class="panel"><div class="panel-header"><div class="row"><div class="feature-icon" style="margin:0">${icon(glyph)}</div><div><h2 class="panel-title">${name}</h2><p class="panel-subtitle">${text}</p></div></div>${pill("NOT CONNECTED", "pill-off")}</div><p class="small muted">A companion app and OS-granted permissions are not available in this build.</p><button class="button button-quiet" type="button" data-action="not-ready" data-feature="${name} connection">${icon("plus")} Connect ${name}</button></section>`).join("")}
    <section class="panel col-span-2"><div class="panel-header"><div><h2 class="panel-title">Permission principles</h2><p class="panel-subtitle">Access must be visible and revocable</p></div>${icon("shield")}</div><div class="grid grid-3"><div class="check-item"><span class="check-state">1</span> Grant only the OS scopes you need</div><div class="check-item"><span class="check-state">2</span> Review each app's access</div><div class="check-item"><span class="check-state">3</span> Revoke from device or Veyra</div></div></section></div>`;
}

function renderWallet() {
  return `${pageHeader("Wallet", "Illustrative testnet interface. Values below are sample data—not balances, holdings or transactions fetched from a chain.", `<span class="pill pill-demo">TESTNET · DEMO DATA</span>`)}
    <section class="panel" style="margin-bottom:13px;background:radial-gradient(ellipse at 87% 20%,rgba(124,133,221,.15),transparent 40%),linear-gradient(145deg,#14192a,#10131d)">
      <div class="row-between wrap"><div><div class="metric-label">Sample portfolio value · not real funds</div><div class="metric-value" style="font-size:32px">$12,840.00 <span class="small muted">USD</span></div><div class="metric-foot">DEMO DATA · no live wallet connected</div></div><div class="row"><button class="button button-secondary" type="button" data-action="not-ready" data-feature="Receive funds">${icon("arrow")} Receive</button><button class="button button-primary" type="button" data-action="wallet-send">${icon("send")} Send preview</button></div></div>
    </section>
    <div class="grid grid-2">
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Sample assets</h2><p class="panel-subtitle">Illustrative values · not chain data</p></div>${pill("DEMO", "pill-demo")}</div>
        <div class="allocation"><div class="allocation-row"><span>VYR</span><span class="allocation-bar"><i style="width:64%"></i></span><strong>64%</strong></div><div class="allocation-row"><span>USDC</span><span class="allocation-bar"><i style="width:24%"></i></span><strong>24%</strong></div><div class="allocation-row"><span>ETH</span><span class="allocation-bar"><i style="width:12%"></i></span><strong>12%</strong></div></div>
        <div class="data-table-wrap" style="margin-top:13px"><table class="data-table"><thead><tr><th>ASSET</th><th>AMOUNT</th><th>VALUE (DEMO)</th></tr></thead><tbody><tr><td><span class="asset-symbol">V</span>VYR</td><td>8,420.00</td><td>$8,420.00</td></tr><tr><td><span class="asset-symbol">◉</span>USDC</td><td>3,080.00</td><td>$3,080.00</td></tr><tr><td><span class="asset-symbol">Ξ</span>ETH</td><td>0.42</td><td>$1,340.00</td></tr></tbody></table></div>
      </section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Transaction activity</h2><p class="panel-subtitle">No real transactions are connected</p></div>${pill("EXAMPLES ONLY", "pill-demo")}</div><div class="empty-state"><div><div class="empty-icon">${icon("activity")}</div><h3>Nothing on-chain</h3><p>Sample asset figures are illustrative. This wallet preview has no signer, RPC connection or transaction history.</p></div></div><div class="divider"></div><div class="row-between" style="padding-top:13px"><span class="small muted">Agent spending permissions</span><a class="text-link small" href="#/security">Review controls ${icon("arrow")}</a></div></section>
    </div>
    <section class="panel" style="margin-top:13px"><div class="panel-header"><div><h2 class="panel-title">Transaction controls</h2><p class="panel-subtitle">Policies to configure before connecting funds</p></div>${icon("shield")}</div><div class="grid grid-3"><div><div class="metric-label">Daily limit</div><div class="small" style="margin-top:8px">Not configured</div></div><div><div class="metric-label">Allowlisted destinations</div><div class="small" style="margin-top:8px">None</div></div><div><div class="metric-label">Sensitive actions</div><div class="small" style="margin-top:8px">Approval required (design target)</div></div></div></section>`;
}

function renderTransactions() {
  return `${pageHeader("Transactions", "On-chain transaction history will appear when connected to a live Veyra RPC endpoint.", `<span class="pill pill-off">NOT CONNECTED</span>`)}
    <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Activity history</h2><p class="panel-subtitle">No transaction data is available</p></div></div><div class="empty-state"><div><div class="empty-icon">${icon("activity")}</div><h3>Connect to a network</h3><p>No fake transaction confirmations or fabricated history are shown. Connect to an actual testnet when it is available.</p><a class="text-link small" href="#/explorer">Open explorer status ${icon("arrow")}</a></div></div></section>`;
}

function renderConnections() {
  const categories = [
    ["Crypto wallets", "WalletConnect / signing provider", "wallet"],
    ["Exchanges", "Official APIs and OAuth", "activity"],
    ["Banking and payments", "Provider APIs; availability varies", "coin"],
    ["Email and calendar", "OAuth-scoped application access", "book"],
    ["Mobile money", "Official partner integrations", "world"]
  ];
  return `${pageHeader("Connections", "Link supported services only through official APIs and scoped authorization. No external providers are integrated in this preview.", `<span class="pill pill-off">0 CONNECTED</span>`)}
    <div class="grid grid-2">${categories.map(([name, desc, glyph]) => `<section class="panel"><div class="panel-header"><div class="row"><div class="feature-icon" style="margin:0">${icon(glyph)}</div><div><h2 class="panel-title">${name}</h2><p class="panel-subtitle">${desc}</p></div></div>${pill("NOT AVAILABLE", "pill-off")}</div><p class="small muted">Provider credentials and authorization scopes are not configured. No secret is requested or stored here.</p><button class="button button-quiet" type="button" data-action="not-ready" data-feature="${name}">View connection requirements ${icon("arrow")}</button></section>`).join("")}
    <section class="panel col-span-2"><div class="panel-header"><div><h2 class="panel-title">Permission model</h2><p class="panel-subtitle">Read access and write access remain separate</p></div>${icon("lock")}</div><div class="grid grid-3"><div class="check-item"><span class="check-state done">${icon("check")}</span> Official API only</div><div class="check-item"><span class="check-state done">${icon("check")}</span> Narrow scopes</div><div class="check-item"><span class="check-state done">${icon("check")}</span> Revoke anytime</div></div></section></div>`;
}

function renderMarketplace() {
  return `${pageHeader("Agent marketplace", "Discoverable agent services and on-chain agreements are planned. There is no live marketplace or agent directory yet.", `<span class="pill pill-off">NOT LIVE</span>`)}
    <section class="panel"><div class="empty-state"><div><div class="empty-icon">${icon("sparkle")}</div><h3>The agent economy is being built</h3><p>There are no listings, providers or purchasing actions in this preview. We won't present sample agents as real services.</p><a class="text-link small" href="#/explorer">View network connection status ${icon("arrow")}</a></div></div></section>`;
}

function renderExplorer() {
  return `${pageHeader("Blockchain explorer", "Inspect blocks and transactions from a live Veyra network when a public testnet is available.", `<span class="pill pill-off">RPC NOT CONFIGURED</span>`)}
    <div class="grid grid-3" style="margin-bottom:13px">${metric("Network", "—", "No live RPC endpoint")}${metric("Latest block", "—", "No fabricated block height")}${metric("Validators", "—", "No active validator set exposed")}</div>
    <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Latest blocks</h2><p class="panel-subtitle">No live chain connection</p></div></div><div class="empty-state"><div><div class="empty-icon">${icon("grid")}</div><h3>Explorer will connect to the network</h3><p>This page intentionally contains no sample blocks or transaction hashes. It will display verified on-chain data once a testnet RPC is configured.</p></div></div></section>`;
}

function renderSecurity() {
  return `${pageHeader("Security centre", "Security controls are preview designs. No authenticated session, device, key, agent or financial connection exists in this frontend.", `<span class="pill pill-demo">NOT ENFORCED</span>`)}
    <div class="grid grid-2">
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Account protection</h2><p class="panel-subtitle">Authentication is not connected</p></div>${icon("lock")}</div><div class="toggle-row"><div><strong>Multi-factor authentication</strong><small>Requires an identity provider integration</small></div><span class="pill pill-off">UNAVAILABLE</span></div><div class="toggle-row"><div><strong>Passkey sign-in</strong><small>Not registered in this preview</small></div><span class="pill pill-off">UNAVAILABLE</span></div><div class="toggle-row"><div><strong>Active sessions</strong><small>No session exists</small></div><span class="pill pill-off">0</span></div></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Agent permissions</h2><p class="panel-subtitle">No agent is provisioned</p></div>${icon("shield")}</div><div class="toggle-row"><div><strong>Spending limit</strong><small>Set a hard limit before wallet access</small></div><span class="pill pill-off">NOT SET</span></div><div class="toggle-row"><div><strong>Withdrawal allowlist</strong><small>Approved destinations only</small></div><span class="pill pill-off">EMPTY</span></div><div class="toggle-row"><div><strong>Sensitive transaction approval</strong><small>Action-specific, before signing</small></div><span class="pill pill-demo">REQUIRED BY DESIGN</span></div></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Emergency controls</h2><p class="panel-subtitle">Controls become effective with a connected runtime</p></div>${icon("bolt")}</div><p class="small muted">No agent is currently running, so there is nothing to pause or revoke. A production pause control must revoke queued work server-side, not just change a browser setting.</p><button class="button button-danger" type="button" disabled title="No agent runtime exists to pause">${icon("bolt")} Pause agent · unavailable</button></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Security activity</h2><p class="panel-subtitle">No security events are being collected</p></div>${icon("activity")}</div><div class="empty-state" style="min-height:110px"><div><h3>No events</h3><p>Audit logging is not connected in this frontend preview.</p></div></div></section>
    </div>`;
}

function renderSettings() {
  return `${pageHeader("Settings", "Preview preferences are held only in this browser session. Account settings require authentication.", `<span class="pill pill-demo">PREVIEW</span>`)}
    <div class="grid grid-2">
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Agent profile preview</h2><p class="panel-subtitle">Not a registered decentralized identity</p></div></div><form data-form="settings-agent"><div class="form-grid"><div class="field"><label for="settings-agent-name">Agent name</label><input id="settings-agent-name" name="agentName" value="${esc(state.agentName)}" maxlength="32"></div><div class="field"><label for="settings-avatar">Avatar</label><select id="settings-avatar" name="avatar">${["✦", "◈", "◉", "✧", "⌘"].map((item) => `<option ${state.avatar === item ? "selected" : ""}>${item}</option>`).join("")}</select></div></div><div class="form-actions"><button class="button button-primary" type="submit">Update preview</button></div><p class="form-notice" id="settings-feedback" role="status"></p></form></section>
      <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Preferences</h2><p class="panel-subtitle">Interface controls only; no account changes</p></div></div><div class="toggle-row"><div><strong>Reduced motion</strong><small>Respect system motion preferences</small></div><input class="toggle" type="checkbox" checked disabled aria-label="Reduced motion preference is controlled by your system"></div><div class="toggle-row"><div><strong>Product updates</strong><small>No email subscription configured</small></div><span class="pill pill-off">NOT SUBSCRIBED</span></div><div class="toggle-row"><div><strong>Connected accounts</strong><small>Manage provider scopes</small></div><a class="text-link small" href="#/connections">Review ${icon("arrow")}</a></div></section>
      <section class="panel col-span-2"><div class="panel-header"><div><h2 class="panel-title">Your data</h2><p class="panel-subtitle">This preview stores no account data on a server</p></div>${icon("lock")}</div><p class="small muted">Prompts and agent settings are held in in-memory browser state only and disappear when you refresh or close the tab. Authentication forms do not send or persist email addresses.</p></section>
    </div>`;
}

const pages = {
  overview: renderOverview,
  agent: renderAgent,
  automations: renderAutomations,
  devices: renderDevices,
  wallet: renderWallet,
  transactions: renderTransactions,
  connections: renderConnections,
  marketplace: renderMarketplace,
  explorer: renderExplorer,
  security: renderSecurity,
  settings: renderSettings
};

function render() {
  const current = routeFromHash();
  state.route = current;
  if (current === "home") app.innerHTML = renderLanding();
  else if (current === "auth") {
    const params = new URLSearchParams(location.hash.split("?")[1] || "");
    state.authMode = params.get("mode") === "signin" ? "signin" : "create";
    app.innerHTML = renderAuth();
  } else if (current === "onboarding") app.innerHTML = renderOnboarding();
  else app.innerHTML = appShell(pages[current] ? current : "overview", (pages[current] || renderOverview)());
  document.title = current === "home" ? "Veyra Network — Intelligence. Ownership. Autonomy." : `${navigation.flatMap((group) => group.items).find((item) => item[0] === current)?.[1] || "Veyra"} · Veyra Network`;
}

function showToast(message) {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  region.append(toast);
  window.setTimeout(() => toast.remove(), 4200);
}

function setAuthFeedback(message) {
  const output = document.getElementById("auth-feedback");
  if (output) output.textContent = message;
}

document.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]");
  if (!action) return;
  const name = action.dataset.action;
  if (name === "marketing-menu") {
    document.getElementById("marketing-links")?.classList.toggle("open");
  } else if (name === "workspace-menu") {
    state.mobileOpen = true;
    render();
  } else if (name === "close-mobile") {
    state.mobileOpen = false;
    render();
  } else if (name === "auth-provider") {
    setAuthFeedback(`${action.dataset.provider} sign-in is not configured. No account was created and no data was sent.`);
  } else if (name === "wallet-auth") {
    setAuthFeedback("Wallet authentication is not connected. Veyra will never ask for your seed phrase or private key.");
  } else if (name === "onboard-next") {
    state.onboardingStep = Math.min(5, state.onboardingStep + 1);
    render();
  } else if (name === "onboard-back") {
    state.onboardingStep = Math.max(1, state.onboardingStep - 1);
    render();
  } else if (name === "avatar") {
    state.avatar = action.dataset.avatar;
    render();
  } else if (name === "not-ready") {
    showToast(`${action.dataset.feature} is not connected in this preview. No access was granted.`);
  } else if (name === "wallet-send") {
    showToast("No wallet signer or testnet RPC is connected. Nothing was signed or broadcast.");
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const formData = new FormData(form);
  const kind = form.dataset.form;

  if (kind === "email-auth") {
    setAuthFeedback("Email authentication is not configured. No account was created and the email was not sent or stored.");
  } else if (kind === "agent-setup") {
    state.agentName = String(formData.get("agentName") || "Ari").trim().slice(0, 32) || "Ari";
    state.onboardingStep = 3;
    render();
  } else if (kind === "onboard-chat") {
    const prompt = String(formData.get("prompt") || "").trim();
    if (!prompt) return;
    state.messages.push(prompt);
    state.onboardingStep = 5;
    render();
  } else if (kind === "agent-command") {
    const prompt = String(formData.get("prompt") || "").trim();
    if (!prompt) return;
    state.messages.push(prompt);
    render();
    document.getElementById("agent-command-input")?.focus();
    showToast("Local prompt draft added. It was not sent to an AI service.");
  } else if (kind === "automation") {
    const title = String(formData.get("title") || "").trim();
    if (!title) return;
    state.automations.push({ title, trigger: String(formData.get("trigger") || "Manual run") });
    render();
    showToast("Draft added to this browser session. It is not scheduled or executed.");
  } else if (kind === "settings-agent") {
    state.agentName = String(formData.get("agentName") || "Ari").trim().slice(0, 32) || "Ari";
    state.avatar = String(formData.get("avatar") || "✦");
    render();
    showToast("Preview profile updated in memory only.");
  }
});

window.addEventListener("hashchange", () => {
  state.mobileOpen = false;
  render();
  window.scrollTo(0, 0);
});

render();
