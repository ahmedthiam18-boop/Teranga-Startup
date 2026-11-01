<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Growth administration uses one protected workspace with search-param views and authenticated server functions; database guards remain the authority for approval and external execution.
- Use the project-owned auth attacher in src/lib/auth-attacher.ts while the generated integration has none; never modify generated integration files.
