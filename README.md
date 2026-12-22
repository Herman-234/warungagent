# WarungAgent — an open agentic website for Indonesian micro-shops

A portable multi-agent network that runs entirely in the browser, so any warung can publish price, stock and bundle agents other agents can call.

WarungAgent publishes its agent network as data (`agent-manifest.json` + `agent-network.json`) and executes it in the visitor's browser (`runtime.js`). A front agent routes Indonesian/English requests to price, stock and promo specialist agents that answer strictly from the published catalog — no invented prices, no server, no account. Peer origins are deny-by-default and private context never leaves the origin. Optional bring-your-own-key LLM configuration is offered; deterministic agents work with no key. Built for real micro-shops in Indonesia where a server bill is not an option.

Entry for the Open Agentic Web Challenge (Devpost, deadline 11 Jan 2027). MIT licence.
