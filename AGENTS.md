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

- Keep price eligibility in the shared product-pricing helper and enforce it in catalogue, detail and cart entry points, so unpriced listings cannot be offered as free purchases.
- Store blog articles in `cms_blog_posts` and serve published posts through the shared CMS layer; staff edits publish immediately because the external journal feed is unavailable.
- Serve private CMS media publicly only when an exact object path is referenced by published content, preserving published images without exposing drafts.
