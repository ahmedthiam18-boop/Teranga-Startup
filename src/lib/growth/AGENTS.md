# Growth AI

- Growth media generation (images, video shots) runs only in server functions through `@lovable.dev/ai-gateway`, behind the same admin, pause and provider-error gate as text; models live in src/lib/growth/visual-core.ts. Generated images stay unsaved until the admin keeps the composed visual; video jobs are tracked in growth_video_jobs and copied once into the private bucket. Why: no fake media, no lost paid job, no approval bypass.
- Growth visuals are composed on canvas from the official logo asset, Montserrat and the shared grid in src/lib/growth/studio.ts (visualLayout, fitLines); the model never draws text or logos. Why: brand and text stay exact and inside margins.
- Per-channel writing rules, generated-text parsing and preview specs live in src/lib/growth/channel-guide.ts and feed both the AI prompt and the previews. Why: one definition of what each network expects.
