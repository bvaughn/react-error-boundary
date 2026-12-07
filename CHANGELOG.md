# Changelog

## 6.1.7

- Fix the boundary not resetting when a `resetKeys` array containing holes (e.g. `new Array(1)`) gets a value at one of those indices. - [#253](https://github.com/bvaughn/react-error-boundary/pull/253)

## 6.1.6

- Memoize context values to avoid unnecessary consumer renders when boundary state is unchanged. - [#250](https://github.com/bvaughn/react-error-boundary/pull/250)
- Preserve optional defaulted props in `withErrorBoundary` types. - [#250](https://github.com/bvaughn/react-error-boundary/pull/250)
- Accept an explicitly provided `undefined` fallback but log an error in development. - [#250](https://github.com/bvaughn/react-error-boundary/pull/250)

## 6.1.5

- Infer the wrapped component's ref type in `withErrorBoundary`. - [#249](https://github.com/bvaughn/react-error-boundary/pull/249)

## 6.1.4

- Handle `null` as a thrown value. - [#247](https://github.com/bvaughn/react-error-boundary/pull/247)

## 6.1.3

- Add `@types/react` as an _optional_ peer dependency. - [#245](https://github.com/bvaughn/react-error-boundary/pull/245)

## 6.1.2

- Update README and doc comments.

## 6.1.1

- Fix the project logo not displaying correctly in the README in Firefox.

## 6.1.0

- Change the error type from `Error` to `unknown`. - [#235](https://github.com/bvaughn/react-error-boundary/pull/235)
- Export the `getErrorMessage` helper method.

## 6.0.3

- Remove `react-dom` from peer dependencies; it was accidentally added during a previous internal refactor.

## 6.0.2

- Update README and generated TypeScript docs.

## 6.0.1

- Update README and generated docs.

# 6.0.0

- The module is ESM-only in order to better work with modern tooling.

# 5.0.0

- Update `withErrorBoundary` types to be compatible with the latest `forwardRef` types. - [#211](https://github.com/bvaughn/react-error-boundary/pull/211)

## 4.1.2

- Remove the `engines` field from `package.json` entirely.

## 4.1.1

- Remove the Node constraint from `engines`.

## 4.1.0

- Relax the `fallback` prop to support the broader `ReactNode` type.

## 4.0.13

- Remove references to the `kcd-scripts` ESLint config from `package.json`.

## 4.0.12

- Support a `null` `fallback` prop. - [#169](https://github.com/bvaughn/react-error-boundary/issues/169)

## 4.0.11

- Re-throw the original error if no fallback is specified. - [#160](https://github.com/bvaughn/react-error-boundary/pull/160)
- Improve the exported prop types. - [#152](https://github.com/bvaughn/react-error-boundary/pull/152)
- Build the bundle with Preconstruct. - [#144](https://github.com/bvaughn/react-error-boundary/pull/144), [#149](https://github.com/bvaughn/react-error-boundary/pull/149)

## 4.0.10

- Target Safari 12+ compatibility (by removing the optional chaining operator and default parameters).

## 4.0.9

- Remove the explicit `ErrorBoundary.render` return type to avoid the TypeScript error "'ErrorBoundary' cannot be used as a JSX component." - [#145](https://github.com/bvaughn/react-error-boundary/issues/145)

## 4.0.8

- Build the release bundle with Preconstruct. - [#144](https://github.com/bvaughn/react-error-boundary/pull/144)

## 4.0.7

- Replace the post-processing `"use client"` insertion step with a custom Parcel plug-in, which should produce better source maps.

## 4.0.6

- Remove arrow function syntax to support older versions of Safari.

## 4.0.5

- Move the `"use client"` directive to the top of the bundled file.

## 4.0.4

- Update README.

## 4.0.3

- `withErrorBoundary` forwards refs.
- Add the `"use client"` directive.

## 4.0.2

- Fix the broken TypeScript definitions file. - [#133](https://github.com/bvaughn/react-error-boundary/issues/133)

## 4.0.1

- Render `ErrorBoundaryContext` around the fallback UI as well, so that the `useErrorBoundary` hook can be used within a fallback component to reset the boundary. For example:

```js
import { useErrorBoundary } from "react-error-boundary";

function ErrorFallback({ error }) {
  const { resetBoundary } = useErrorBoundary();

  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre style={{ color: "red" }}>{error.message}</pre>
      <button onClick={resetBoundary}>Try again</button>
    </div>
  );
}
```

# 4.0.0

- Replace the `useErrorHandler` hook with `useErrorBoundary`, which can be used to show an error boundary or dismiss one.
- Merge the `onReset` and `onResetKeysChange` props; `onReset` is passed a "details" object explaining the cause of the reset.

### Why did the `useErrorHandler` hook change?

The old hook had two design flaws, both related to its `givenError` parameter:

- All the hook did was `throw` this value. This seemed unnecessary, because a component that already has a reference to an error during render can `throw` the value itself.
- It did not properly re-throw `null` or `undefined` values. (Although an edge case, JavaScript allows throwing _any_ value.)

If you were using the `givenError` parameter, throw the value directly instead:

```js
// Before
function Greeting() {
  const [name, setName] = React.useState("");
  const { greeting, error } = useGreeting(name);
  useErrorHandler(error);
```

```js
// After
function Greeting() {
  const [name, setName] = React.useState("");
  const { greeting, error } = useGreeting(name);
  if (error) {
    throw error;
  }
```

### Show the nearest error boundary from an event handler

React only handles errors thrown during render or during component lifecycle methods (e.g. effects and did-mount/did-update). Errors thrown in event handlers, or after async code has run, will not be caught. The `useErrorBoundary` hook can be used to pass those errors to the nearest error boundary:

```js
import { useErrorBoundary } from "react-error-boundary";

function Example() {
  const { showBoundary } = useErrorBoundary();

  useEffect(() => {
    fetchGreeting(name).then(
      (response) => {
        // Set data in state and re-render
      },
      (error) => {
        // Show error boundary
        showBoundary(error);
      },
    );
  });

  // Render ...
}
```

### Dismiss the nearest error boundary

A fallback component can use the `useErrorBoundary` hook to ask the nearest error boundary to retry the render that originally failed:

```js
import { useErrorBoundary } from "react-error-boundary";

function ErrorFallback({ error }) {
  const { resetBoundary } = useErrorBoundary();

  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre style={{ color: "red" }}>{error.message}</pre>
      <button onClick={resetBoundary}>Try again</button>
    </div>
  );
}
```

## 3.1.4

- Remove a class instance property. - [#98](https://github.com/bvaughn/react-error-boundary/pull/98)

## 3.1.3

- `useErrorHandler` uses `unknown` instead of `Error`. - [#83](https://github.com/bvaughn/react-error-boundary/issues/83), [#89](https://github.com/bvaughn/react-error-boundary/pull/89)

## 3.1.2

- Help TypeScript find its way for the `ErrorBoundaryProps` union. - [#90](https://github.com/bvaughn/react-error-boundary/pull/90)

## 3.1.1

- Fix the first `resetKeys` update being ignored after an error is thrown on mount. - [#74](https://github.com/bvaughn/react-error-boundary/issues/74), [#84](https://github.com/bvaughn/react-error-boundary/issues/84), [#85](https://github.com/bvaughn/react-error-boundary/pull/85)

## 3.1.0

- Migrate the codebase to TypeScript. - [#76](https://github.com/bvaughn/react-error-boundary/pull/76)

## 3.0.2

- Fix TypeScript types for `onError`. - [#70](https://github.com/bvaughn/react-error-boundary/pull/70)

## 3.0.1

- Update TypeScript types for the 3.0.0 breaking change. - [#69](https://github.com/bvaughn/react-error-boundary/pull/69)

# 3.0.0

- Avoid a double render. - [#68](https://github.com/bvaughn/react-error-boundary/pull/68)

### Breaking changes

- `componentStack` is no longer passed in the props given to `FallbackComponent` and `fallbackRender`.

## 2.3.2

- Switch to `getDerivedStateFromError` to avoid an unnecessary re-render. - [#66](https://github.com/bvaughn/react-error-boundary/issues/66), [#67](https://github.com/bvaughn/react-error-boundary/pull/67)

## 2.3.1

- Fix the `FallbackComponent` type. - [#61](https://github.com/bvaughn/react-error-boundary/issues/61), [#62](https://github.com/bvaughn/react-error-boundary/pull/62)

## 2.3.0

- Add the `useErrorHandler` hook for handling errors. - [#59](https://github.com/bvaughn/react-error-boundary/pull/59)

## 2.2.3

- Point the `package.json` `types` field to the included type declarations. - [#58](https://github.com/bvaughn/react-error-boundary/pull/58)

## 2.2.2

- Compare the length of `resetKeys` when checking whether they have changed. - [#56](https://github.com/bvaughn/react-error-boundary/pull/56)

## 2.2.1

- Publish types. - [#55](https://github.com/bvaughn/react-error-boundary/pull/55)

## 2.2.0

- Add the `onResetKeysChange` prop, called when the reset keys change. - [#52](https://github.com/bvaughn/react-error-boundary/pull/52)
- Pass arguments to the `onReset` callback. - [#51](https://github.com/bvaughn/react-error-boundary/pull/51)

## 2.1.0

- Add the `onReset` and `resetKeys` props. - [#50](https://github.com/bvaughn/react-error-boundary/pull/50)

## 2.0.2

- Fix TypeScript typings, which are now exported as named exports. - [#47](https://github.com/bvaughn/react-error-boundary/pull/47)

## 2.0.1

- Ensure the fallback props have the correct type.

# 2.0.0

- Support resetting the error state. - [#15](https://github.com/bvaughn/react-error-boundary/issues/15), [#26](https://github.com/bvaughn/react-error-boundary/issues/26), [#34](https://github.com/bvaughn/react-error-boundary/issues/34), [#46](https://github.com/bvaughn/react-error-boundary/pull/46)

### Breaking changes

- There is no longer a default `FallbackComponent`.
- The codebase is no longer written in Flow, so Flow types are no longer available.
