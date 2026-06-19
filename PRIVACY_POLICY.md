# Privacy Policy — RedBin Selector

**Effective date:** 2026-06-19  
**Last updated:** 2026-06-19

---

## 1. Overview

RedBin Selector is a Chrome browser extension that helps you manage your YouTube Watch Later playlist. This policy explains what data the extension accesses, what it stores, and what it does not do.

**Short version:** RedBin Selector collects no personal data, sends nothing to any server, and stores only your own settings locally in your browser.

---

## 2. Data we collect

**None.**

RedBin Selector does not collect, transmit, sell, or share any personal information, browsing history, video data, or usage statistics.

---

## 3. Permissions used

The extension requests the following Chrome permissions:

| Permission | Why it is needed |
|---|---|
| `activeTab` | Read the current YouTube tab to find and interact with Watch Later videos |
| `scripting` | Inject the content script into YouTube pages |
| `tabs` | Detect when you navigate to the Watch Later playlist |
| `storage` | Save your preferences (speed setting, confirm dialog toggle) locally in your browser |

No permission is used for any purpose beyond what is described above.

---

## 4. Local storage

RedBin Selector uses `chrome.storage.local` to save:

- Your preferred deletion speed (Slow / Normal / Fast)
- Whether the confirmation dialog is enabled

This data never leaves your browser. It is not synced, not backed up, and not accessible to anyone other than you.

---

## 5. What the extension does NOT do

- Does not collect or store video titles, video IDs, or any YouTube content
- Does not track which videos you delete
- Does not use cookies
- Does not make any network requests to external servers
- Does not include analytics, telemetry, or crash reporting
- Does not access your Google account or YouTube account credentials
- Does not run on any website other than `https://www.youtube.com/*`

---

## 6. Third-party services

RedBin Selector does not integrate with any third-party service.

The optional PayPal donation link in the extension popup opens PayPal's website in a new tab. RedBin Selector does not transmit any data to PayPal — following that link is entirely voluntary and governed by [PayPal's own privacy policy](https://www.paypal.com/myaccount/privacy/privacyhub).

---

## 7. Children's privacy

RedBin Selector does not collect any data from anyone, including children under 13.

---

## 8. Changes to this policy

If this policy changes, the updated version will be published in this file with a new **Last updated** date. Because the extension collects no data, changes to this policy are expected to be minimal.

---

## 9. Contact

If you have questions about this privacy policy, open an issue in the [GitHub repository](https://github.com/garnanpacheco/redbin-selector/issues).
