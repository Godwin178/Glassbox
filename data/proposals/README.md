# Community proposals

Each proposal is one JSON file in this directory, named `<id>.json`, submitted
by pull request. When a maintainer merges the pull request, the
`promote-proposals` GitHub Action validates every file here and regenerates
the versioned registry at `data/proposals.json`, which the website and
`GET /api/proposals` publish.

Schema:

```json
{
  "id": "short-slug-matching-the-filename",
  "title": "Proposal title (5-120 characters)",
  "description": "Problem, suggested change, and who it helps (20-5000 characters)",
  "status": "under-review",
  "author": "optional name or GitHub handle",
  "discussionUrl": "optional https://github.com/Godwin178/Glassbox/issues/<n>",
  "submittedAt": "optional YYYY-MM-DD"
}
```

Allowed statuses: `under-review`, `accepted`, `in-progress`, `complete`,
`not-accepted`. New submissions start as `under-review`; only maintainers
change status, after review. Submitting a proposal is a request for review,
not approval or a promise of implementation. Never include private keys,
seed phrases, or personal data.
