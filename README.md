<img src="https://react-error-boundary-lib.vercel.app/og.png" alt="react-error-boundary logo" width="400" height="210" />

`react-error-boundary`: Reusable React [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) component. Supports all React renderers (including React DOM and React Native).

### If you like this project, 🎉 [become a sponsor](https://github.com/sponsors/bvaughn/) or ☕ [buy me a coffee](http://givebrian.coffee/)

> [!NOTE]
> Projects using frameworks or runtimes that don't support ES Modules should use version 5 of this library.

## Getting started

```sh
# npm
npm install react-error-boundary

# pnpm
pnpm add react-error-boundary

# yarn
yarn add react-error-boundary
```

## Documentation

Read the [react-error-boundary docs](https://react-error-boundary-lib.vercel.app/) for examples, API reference, and troubleshooting. The docs also include a [frequently asked questions guide](https://react-error-boundary-lib.vercel.app/common-questions).

## Quick start

Wrap an `ErrorBoundary` around the part of the tree where you want to show a fallback UI if rendering fails. Your fallback can call `resetErrorBoundary` to clear the error and retry rendering:

```tsx
"use client";

import { ErrorBoundary, getErrorMessage } from "react-error-boundary";

export default function App() {
  return (
    <ErrorBoundary
      fallbackRender={({ error, resetErrorBoundary }) => (
        <div role="alert">
          <p>Something went wrong:</p>
          <pre>{getErrorMessage(error)}</pre>
          <button onClick={resetErrorBoundary}>Try again</button>
        </div>
      )}
      onError={(error, info) => {
        // Log the error to your error reporting service
      }}
      onReset={() => {
        // Reset any state that may have caused the error
      }}
    >
      {/* Components protected by this boundary */}
    </ErrorBoundary>
  );
}
```

## What errors are caught?

This package is built on top of React [error boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary), so it follows React's rules for what errors are caught.

Error boundaries catch errors thrown while rendering the tree below them.

Error boundaries do not catch errors from:

- Server-side rendering
- Event handlers
- The error boundary itself
- Async code that runs after rendering, like `setTimeout` callbacks or unresolved promises

## Event handler and async errors

For event handler errors and async callback errors:

- Use `useErrorBoundary` to pass caught errors to the nearest boundary.
- In React 19, `useTransition` Actions can be an alternative: errors thrown from a function passed to the returned `startTransition` function are caught by the nearest boundary.

```tsx
"use client";

import { useTransition } from "react";
import { ErrorBoundary } from "react-error-boundary";

function AddCommentContainer() {
  return (
    <ErrorBoundary fallback={<p>Could not add comment</p>}>
      <AddCommentButton />
    </ErrorBoundary>
  );
}

function AddCommentButton() {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await addComment();
    });
  }

  return (
    <button disabled={isPending} onClick={handleClick}>
      {isPending ? "Adding..." : "Add comment"}
    </button>
  );
}
```

<!-- react-lib-tools:api:begin -->

## Components

### ErrorBoundary

A reusable React [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) component.
Wrap this component around other React components to "catch" errors and render a fallback UI.

Catches errors thrown while rendering the tree below it.

Does not catch errors from:
- Server-side rendering
- Event handlers
- The error boundary itself
- Async code that runs after rendering, like `setTimeout` callbacks or unresolved promises

Event handler and async errors:

- Use `useErrorBoundary` to pass caught errors to the nearest boundary
- In React 19, errors thrown from a function passed to the `startTransition` function returned by `useTransition`
  are caught by the nearest boundary

ℹ️ The component provides several ways to render a fallback: `fallback`, `fallbackRender`, and `FallbackComponent`.
Refer to the documentation to determine which is best for your application.

ℹ️ This is a **client component**. You can only pass props to it that are serializable or use it in files that have a `"use client";` directive.

#### Required props

None

#### Optional props

<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>onError</td>
      <td><p>Optional callback to enable e.g. logging error information to a server.</p>
<ul>
<li><code>error</code> Value that was thrown; typically an instance of <code>Error</code></li>
<li><code>info</code> React &quot;component stack&quot; identifying where the error was thrown</li>
</ul>
</td>
    </tr>
    <tr>
      <td>onReset</td>
      <td><p>Optional callback to be notified when an error boundary is reset so React can retry the failed render.</p>
</td>
    </tr>
    <tr>
      <td>resetKeys</td>
      <td><p>When changed, these keys will reset a triggered error boundary.
This can be useful when an error condition may be tied to some specific state (that can be uniquely identified by key).
See the documentation for examples of how to use this prop.</p>
</td>
    </tr>
    <tr>
      <td>fallback</td>
      <td><p>Static content to render in place of an error if one is thrown.</p>
<pre><code class="language-tsx">&lt;ErrorBoundary fallback={&lt;div className=&quot;text-red&quot;&gt;Something went wrong&lt;/div&gt;} /&gt;
</code></pre>
</td>
    </tr>
    <tr>
      <td>FallbackComponent</td>
      <td><p>React component responsible for returning a fallback UI based on a thrown value.</p>
<pre><code class="language-tsx">&lt;ErrorBoundary FallbackComponent={Fallback} /&gt;
</code></pre>
</td>
    </tr>
    <tr>
      <td>fallbackRender</td>
      <td><p><a href="https://react.dev/reference/react/Children#calling-a-render-prop-to-customize-rendering">Render prop</a> function responsible for returning a fallback UI based on a thrown value.</p>
<pre><code class="language-tsx">&lt;ErrorBoundary fallbackRender={({ error, resetErrorBoundary }) =&gt; &lt;div&gt;...&lt;/div&gt;} /&gt;
</code></pre>
</td>
    </tr>
  </tbody>
</table>

## Hooks

### useErrorBoundary

Convenience hook for imperatively showing or dismissing error boundaries.

⚠️ This hook must only be used within an `ErrorBoundary` subtree.

**Returns:** The currently visible `error` (if one has been thrown), a `resetBoundary` method to reset and retry the nearest active error boundary, and a `showBoundary` method to display an error in the nearest error boundary

<!-- react-lib-tools:api:end -->

# FAQ
## `ErrorBoundary` cannot be used as a JSX component
This error can be caused by incompatible or multiple versions of [react](https://npmjs.com/package/react) and [@types/react](https://npmjs.com/package/@types/react). Version 6 of this library supports React 18 and 19. Ensure that `@types/react` uses the same major version as React. For example, in a React 18 project:

If using npm:

```sh
npm install --save-dev @types/react@18
```

If using Yarn:

```sh
yarn add --dev @types/react@18
```

For React 19, use `@types/react@19` instead. If your project uses `@types/react-dom`, update it to the same major version in the same command. For example:

```sh
npm install --save-dev @types/react@18 @types/react-dom@18
```

If the error persists, inspect the dependency tree for multiple versions (for example, `npm ls @types/react` or `yarn why @types/react`). If more than one version is listed, update the dependency that pulls in the other version, or force a single version with [`overrides`](https://docs.npmjs.com/cli/v12/configuring-npm/package-json#overrides) (npm, using `"$@types/react"` as the value to match your direct dependency) or [`resolutions`](https://yarnpkg.com/configuration/manifest#field-resolutions) (Yarn).

---

[This blog post](https://kentcdodds.com/blog/use-react-error-boundary-to-handle-errors-in-react) shows more examples of how this package can be used, although it was written for the [version 3 API](https://github.com/bvaughn/react-error-boundary/releases/tag/v3.1.4).
