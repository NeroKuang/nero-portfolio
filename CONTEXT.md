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

**BeiChuangBrand**:
The fictional studio identity for CaseStudies onepager-studio and discord-bot: A「墨縫」mark mixed with B warm-clay palette; type stack Noto Serif TC / Cormorant / Noto Sans TC.
_Avoid_: treating it as Nero’s own mark; Orbit cyan as its accent

**DemoBrandPage**:
A CaseStudy demo may use its full fictional brand palette (including light grounds) after navigation; it is not required to match the main Orbit tokens.
_Avoid_: forcing every demo to stay on the shared dark flavor-only overlay

**CaseHoverBleed** (removed 2026-12-01):
Whole-page brand recolor on case hover was tried and removed as too abrupt; case cards keep brand marks only.
_Avoid_: reintroducing page-wide hover recolor without an explicit product ask

**CoastGatheringBrand**:
The fictional event/booking identity for the booking-signup CaseStudy: Fraunces wordmark with animated water-wash emphasis on「小聚」, far-sea blue palette (Set C).
_Avoid_: neon blues; underlining the whole name; wave motion without a reduced-motion static fallback

**SaltLineBrand**:
The fictional shop identity for the shop-checkout CaseStudy: Set A shore-line wordmark with sparse salt dots, beach gray-blue palette, medium page grain. Sand cursor trail was explored in brand kit but is off on the live shop demo.
_Avoid_: promo red; luxury gold; dense dirty noise; hover-only information

**RiAnKilnBrand**:
The fictional dessert-stall identity for the sheets-backend CaseStudy: Set B framed kiln mark with a heat curl, warm-orange rice-paper palette, Literata display type, and a soft kiln-mouth glow (reduced-motion off).
_Avoid_: industrial cold gray UI chrome; heavy clay pottery texture; promo neon; pastel-pink dessert cliché

**NoonBentoBrand**:
The fictional bento-shop identity for the order-notify CaseStudy: B+C circular mark with a three-cell tray and noon dot inside, noon-light rice + soft gold palette, IBM Plex Sans, and a restrained notify ripple (reduced-motion off). Wide flat tray mark for headers.
_Avoid_: delivery promo red; black-gold luxury; clinic green; cartoon stickers; SaaS gray chrome

**EngineeringLab**:
Career-track synthetic demos under `/work/payment-ops.html` and `/work/erp-inventory.html` (plus matching `/demo/*`). Orbit-dark UI, explicitly MOCK; not freelance catalog SKUs and not real payment/ERP systems.
_Avoid_: mixing EngineeringLab copy into PriceTier; implying real client money or inventory

**DualVisitorPath**:
Home `/#paths` and `/about.html#paths` offer Freelance vs Career doors so recruiters and clients do not confuse synthetic labs with client case studies.
_Avoid_: a single undifferentiated hero CTA that only sells freelance services
