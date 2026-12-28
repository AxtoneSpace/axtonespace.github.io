const SNIPPETS = {
  python: `from apify_client import ApifyClient

client = ApifyClient("<YOUR_APIFY_TOKEN>")

run = client.actor("axtonespace/website-contact-email-extractor").call(run_input={
    "websites": ["apify.com", "linear.app"],
    "maxPagesPerSite": 3,
})

for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(item["domain"], "=>", item["primaryEmail"], "|", item["techStackList"])`,

  node: `import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const run = await client.actor('axtonespace/website-contact-email-extractor').call({
  websites: ['apify.com', 'linear.app'],
  maxPagesPerSite: 3,
});

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.table(items.map((x) => ({
  domain: x.domain,
  email: x.primaryEmail,
  whatsapp: x.whatsappUrl,
  tech: x.techStackList,
})));`,

  n8n: `// HTTP Request Node (POST)
// URL:
https://api.apify.com/v2/acts/axtonespace~website-contact-email-extractor/run-sync-get-dataset-items

// Header:
Authorization: Bearer YOUR_APIFY_TOKEN
Content-Type: application/json

// JSON Body:
{
  "websites": ["apify.com", "linear.app"],
  "maxPagesPerSite": 3
}`,

  curl: `curl -X POST "https://api.apify.com/v2/acts/axtonespace~website-contact-email-extractor/run-sync-get-dataset-items" \\
  -H "Authorization: Bearer $APIFY_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "websites": ["apify.com", "linear.app"],
    "maxPagesPerSite": 3
  }'`
};

const codeDisplay = document.getElementById('code-display');
const tabButtons = document.querySelectorAll('.tab');
const copyBtn = document.getElementById('copy-code-btn');

let activeKey = 'python';

function renderTab(key) {
  activeKey = key;
  codeDisplay.textContent = SNIPPETS[key] || '';
  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === key;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => renderTab(btn.dataset.tab));
});

copyBtn.addEventListener('click', async () => {
  const text = SNIPPETS[activeKey] || '';
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 1500);
  } catch {
    copyBtn.textContent = 'Copy failed';
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 1500);
  }
});

renderTab('python');
