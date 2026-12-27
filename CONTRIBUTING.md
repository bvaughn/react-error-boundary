# Contributing

Thanks for your interest in contributing to this project!

Here are a couple of guidelines to keep in mind before opening a Pull Request:

- Please open a GitHub issue for discussion _before_ submitting any significant changes to this API (including new features or functionality).
- Please don't submit code that has been written by code-generation tools such as Copilot or Claude without first reviewing and testing the changeset.

## Bug fixes need a real-world case

Please only send fixes for problems that you or someone else has actually run into. Every extra guard or edge case is code I have to maintain, so "this could theoretically happen" usually isn't enough. If you found something by inspection and think it matters, open an issue first and explain who would realistically hit it.

PRs without this may be closed without detailed review.

## Local development

To get started:
```sh
pnpm install
```

### Running the documentation site locally

The documentation site is a great place to test pending changes. It runs on localhost port 3000 and can be started by running:
```sh
pnpm dev 
```

### Running tests locally

To run unit tests locally:
```sh
pnpm test
```

### Updating assets

Before submitting, also make sure to update generated docs/examples:
```
pnpm compile
pnpm prettier
pnpm lint
```

> [!NOTE]
> If you forget this step, CI will remind you!
