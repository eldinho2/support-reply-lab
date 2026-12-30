# Support Reply Lab

A small independent, AI-assisted prototype for the TensorPass Support Specialist application. It explores AI Connect as a support workflow: look up a fictional troubleshooting guide, inspect the source, and draft a grounded response using the visitor's own AI account.

**Not an official TensorPass product.** The five knowledge-base guides are synthetic examples, not vendor policy.

## Run locally

Requires Node.js 18+; no install step or provider API key is necessary for local search.

```sh
npm test
npm start
```

Visit http://localhost:4173. Search for `rate limit 429`, open KB-103, and inspect its steps and escalation guidance. Search for `quantum telescope` to verify the fallback. The local UI and tool tests do not need a wallet.

## Try live AI

1. Create a public site key for a domain you own at [TensorPass sites](https://plan.tensorpass.app/sites), or using the [official CLI](https://tensorpass.app/docs/quickstart/site-key). Keys also work on localhost.
2. Restart the app with the issued public key:
   - Bash: `TENSORPASS_SITE_KEY=tpk_your_key npm start`
   - PowerShell: `$env:TENSORPASS_SITE_KEY="tpk_your_key"; npm start`
3. Open in a supported browser with an AI Wallet account connected, click **Enable AI Connect**, and approve the site in the wallet.
4. Ask “My request returned 429. Draft a reply.” The expected tool sequence is `search_support_articles` followed by `read_support_article`. The result should cite KB-103, suggest waiting/retrying once, and advise escalation if the problem persists.
5. Ask “How do I change the account's billing plan?” No relevant article should produce an honest escalation instead of invented policy.

The page loads the official `@tensorpass/aiconnect-elements` release 0.1.30 from jsDelivr only after the visitor clicks the enable button. A site key is public, not a provider secret. The official SDK also supports an existing AI Wallet without a site key (with reduced connection options); the site key is recommended. This demo disables free answers and requests explicit tool approval. Inference uses the visitor's selected AI provider, not a shared application API key. No live AI request was performed on the developer's behalf; live testing requires a connected account. No accounts were created or keys issued for this prototype.

## Architecture

- `public/kb.mjs`: local, synthetic documents; deterministic keyword ranking; strict tool name/argument validation and bounded results. The two read-only tools implement the SDK's `listTools/callTool` contract.
- `public/app.mjs`: local search renders text safely; explicit lazy loading of AI Connect; a ground-truth prompt requires querying articles and citing IDs.
- `public/index.html`: responsive workspace with an optional AI Connect chat.
- `server.mjs`: dependency-free HTTP server with allowlisted file paths and no writes; exposes only the public site key configuration.
- `test/kb.test.mjs`: Node's built-in test suite.

## Privacy / limits

Never paste passwords, provider keys, contact information or real customer records into the demo. The selected AI provider receives messages and tool outputs. The local tools access only the synthetic articles; there are no write tools, customer lookups, hidden actions, provider secrets or telemetry added by this prototype. SDK behavior may include its own connection flow. The assistant cannot enforce every model response; all drafts are for human review. The support team should not rely on generated text without verifying the referenced guide.

## References

- [AI Connect Web Components](https://tensorpass.app/docs/modules/web-components) (custom element and JS ToolSource contract)
- [Official React quickstart](https://tensorpass.app/docs/quickstart/react) (read-only local tool source example)
- [Site key reference](https://tensorpass.app/docs/quickstart/site-key) (optional local testing, production configuration)
- [Open source SDK](https://github.com/tensorpass/aiconnect)

## Disclosure

AI tooling was used to create this prototype. The applicant should personally review and run it before sharing it or claiming familiarity with implementation details.
