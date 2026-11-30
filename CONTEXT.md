# Nero Portfolio

Glossary for Nero’s personal freelance portfolio site. Implementation-free.

## Language

**ServiceColumn**:
One of three visitor-facing service groups: WebPresence (sites / brand / booking), CommerceOps (shop / payments / light backends / i-chef / invoice-logistics add-ons), AutomationBots (notify / chat bots / crawlers listed in catalog).
_Avoid_: flat ungrouped tool list as the primary IA

**CaseStudy**:
A synthetic, informal demonstration page under `/work/*`. Not a live client production system. Must be labeled as informal / synthetic.
_Avoid_: implying a real named client without consent

**PriceTier**:
Website packaging levels Lite / Standard / Brand sharing one ladder for one-pagers, brand sites, and personal-IP sites; Brand uses a range plus line items and requires written quote.
_Avoid_: three conflicting price tables for those site types

**HostingPlan**:
Ongoing monthly plan after go-live: SelfHosted, StaticHost, LightEdits, DynamicOps, PriorityOps. StaticHost is NT$199/month for static sites only—not a universal fee for every project.
_Avoid_: one flat NT$199 for commerce/bots

**CatalogCard**:
Home-directory entry for a service capability. May link to a CaseStudy, Pricing row, or both. Not every CatalogCard has a CaseStudy in V1.
_Avoid_: treating every priced SKU as requiring a full case page

**InstantPush**:
Order/form alert delivered on one agreed realtime channel: Telegram or Discord (client chooses one). Public copy must not offer LINE Notify (service discontinued); a short retirement note appears only on InstantPush catalog, pricing row, and the order-notify CaseStudy.
_Avoid_: listing LINE Notify as an available channel; conflating InstantPush with ChatBot

**ChatBotSku**:
Single-purpose chat bot on Telegram, Discord, or LINE Official Account / Messaging (not Notify). Wording:「聊天 Bot（Telegram／Discord／LINE 官方帳擇一）」.
_Avoid_: implying LINE Notify; multi-channel routing middlewares as the base SKU
