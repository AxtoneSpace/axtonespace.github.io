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

// Reviews & Feedback Form
const RATING_LABELS = {
  1: '1 / 5 — Poor',
  2: '2 / 5 — Fair',
  3: '3 / 5 — Good',
  4: '4 / 5 — Great',
  5: '5 / 5 — Excellent',
};

const reviewForm = document.getElementById('review-form');
if (reviewForm) {
  const starButtons = Array.from(reviewForm.querySelectorAll('.star-btn'));
  const ratingLabel = document.getElementById('rating-label');
  const productInput = document.getElementById('review-product');
  const nameInput = document.getElementById('review-name');
  const roleInput = document.getElementById('review-role');
  const messageInput = document.getElementById('review-message');
  const publicCheckbox = document.getElementById('review-public');
  const honeyInput = document.getElementById('review-honey');
  const submitBtn = document.getElementById('review-submit-btn');
  const statusBox = document.getElementById('review-status');

  let selectedRating = 5;

  function updateStars(rating) {
    selectedRating = Math.min(5, Math.max(1, Number(rating) || 5));
    starButtons.forEach((btn) => {
      const value = Number(btn.dataset.rating);
      btn.classList.toggle('active', value <= selectedRating);
      btn.setAttribute('aria-checked', String(value === selectedRating));
    });
    if (ratingLabel) {
      ratingLabel.textContent = RATING_LABELS[selectedRating];
    }
  }

  starButtons.forEach((btn) => {
    btn.addEventListener('click', () => updateStars(btn.dataset.rating));
    btn.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = Math.min(5, selectedRating + 1);
        updateStars(next);
        starButtons[next - 1].focus();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault();
        const prev = Math.max(1, selectedRating - 1);
        updateStars(prev);
        starButtons[prev - 1].focus();
      }
    });
  });

  function showStatus(kind, text) {
    statusBox.hidden = false;
    statusBox.className = `review-status ${kind}`;
    statusBox.textContent = text;
  }

  function showFallback(subject, bodyText) {
    statusBox.hidden = false;
    statusBox.className = 'review-status is-fallback';
    statusBox.textContent = '';

    const note = document.createElement('p');
    note.textContent = 'Direct submission could not be completed right now. You can send this review directly by email or copy it in one click:';
    statusBox.appendChild(note);

    const actions = document.createElement('div');
    actions.className = 'fallback-actions';

    const mailLink = document.createElement('a');
    mailLink.className = 'fallback-btn';
    mailLink.href = `mailto:axtonespace@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    mailLink.textContent = 'Open Email App';

    const copyReviewBtn = document.createElement('button');
    copyReviewBtn.type = 'button';
    copyReviewBtn.className = 'fallback-btn secondary';
    copyReviewBtn.textContent = 'Copy Review Text';
    copyReviewBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bodyText);
        copyReviewBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyReviewBtn.textContent = 'Copy Review Text';
        }, 1600);
      } catch {
        copyReviewBtn.textContent = 'Copy failed';
      }
    });

    actions.appendChild(mailLink);
    actions.appendChild(copyReviewBtn);
    statusBox.appendChild(actions);
  }

  reviewForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (honeyInput && honeyInput.value.trim() !== '') {
      showStatus('is-success', 'Thank you! Your review has been received.');
      return;
    }

    const message = messageInput.value.trim();
    if (message.length < 10) {
      showStatus('is-error', 'Please write at least 10 characters so your review is helpful.');
      messageInput.focus();
      return;
    }

    const product = productInput.value;
    const name = nameInput.value.trim() || 'Anonymous';
    const role = roleInput.value.trim() || 'Not specified';
    const allowPublic = publicCheckbox.checked ? 'Yes' : 'No';
    const subject = `[AxtoneSpace Review] ${selectedRating}/5 — ${product}`;
    const formattedBody = [
      `Product: ${product}`,
      `Rating: ${selectedRating} / 5`,
      `Name: ${name}`,
      `Role / Use Case: ${role}`,
      `Public display consent: ${allowPublic}`,
      '',
      'Review:',
      message,
    ].join('\n');

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Submitting...';

    try {
      const response = await fetch('https://formsubmit.co/ajax/axtonespace@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: subject,
          _template: 'table',
          rating: `${selectedRating} / 5`,
          product,
          name,
          role,
          publicDisplay: allowPublic,
          message,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false || data.success === 'false') {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      showStatus('is-success', 'Thank you! Your review has been sent for moderation. Feel free to also drop a quick rating on Apify Store.');
      messageInput.value = '';
    } catch {
      showFallback(subject, formattedBody);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });

  updateStars(5);
}
