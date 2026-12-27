import {
  AppRoot,
  Callout,
  Code,
  ExternalLink,
  type CommonQuestion,
  type DefaultPath,
  type NavConfig,
} from "react-lib-tools";
import { repository } from "../package.json";
import Logo from "../public/favicon.svg?react";
import { html as htmlInstallTypes } from "../public/generated/examples/InstallTypes.json";
import { html as htmlNpmInstallTypesWithReactDom } from "../public/generated/examples/NpmInstallTypesWithReactDom.json";
import { Link } from "./components/Link";
import { routes, type Path } from "./routes";

export default function App() {
  return (
    <AppRoot
      commonQuestions={commonQuestions}
      enableSiteSearch
      nav={nav}
      overview={
        <>
          <div>
            React components and utils for managing runtime errors. Supports all
            React renderers (including React DOM and React Native).
          </div>
          <Callout children={clientSideWarning} intent="warning" />
        </>
      }
      packageDescription="runtime error handling"
      packageLogo={<Logo className="reb-logo w-8 h-8" />}
      packageName="react-error-boundary"
      repositoryUrl={repository.url}
      routes={routes}
    />
  );
}

const nav: NavConfig<Path | DefaultPath> = [
  { path: "/", title: "Getting started" },
  {
    title: "Examples",
    links: [
      { path: "/examples/fallback", title: "Fallback content" },
      { path: "/examples/render-prop", title: "Render prop" },
      { path: "/examples/fallback-component", title: "Fallback component" },
      { path: "/examples/error-logging", title: "Error logging" },
      {
        path: "/examples/async-user-code-errors",
        title: "Events & async methods",
      },
      { path: "/examples/transition-errors", title: "Transition errors" },
      {
        path: "/examples/retry-nearest-boundary",
        title: "Retry nearest boundary",
      },
    ],
  },
  {
    title: "API",
    links: [
      { path: "/api/error-boundary-props", title: "ErrorBoundary" },
      { path: "/api/use-error-boundary-hook", title: "useErrorBoundary hook" },
      { path: "/api/with-error-boundary-hoc", title: "withErrorBoundary HOC" },
      { path: "/api/get-error-message", title: "getErrorMessage helper" },
    ],
  },
  { path: "/common-questions", title: "Common questions" },
  { path: "/support", title: "Support" },
];

const clientSideWarning = (
  <div className="flex flex-col gap-2">
    <div>
      This package is built on top of React{" "}
      <ExternalLink href="https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary">
        error boundaries
      </ExternalLink>
      , so it follows React's rules for what errors are caught.
    </div>
    <div>
      Error boundaries catch errors thrown while rendering the tree below them.
    </div>
    <div>This means that it can't catch errors from:</div>
    <ul className="pl-8">
      <li className="list-disc">Server-side rendering</li>
      <li className="list-disc">Event handlers</li>
      <li className="list-disc">The error boundary itself</li>
      <li className="list-disc">
        Async code that runs after rendering, like <code>setTimeout</code>{" "}
        callbacks or unresolved promises
      </li>
    </ul>
    <div>For event handler errors and async callback errors:</div>
    <ul className="pl-8">
      <li className="list-disc">
        Use <code>useErrorBoundary</code> to pass caught errors to the nearest
        boundary. <Link to="/examples/async-user-code-errors">Learn more</Link>.
      </li>
      <li className="list-disc">
        In React 19, errors thrown from a function passed to the{" "}
        <code>startTransition</code> function returned by{" "}
        <code>useTransition</code> are caught by the nearest boundary.{" "}
        <Link to="/examples/transition-errors">Learn more</Link>.
      </li>
    </ul>
  </div>
);

const commonQuestions: CommonQuestion[] = [
  {
    id: "uncaught-error",
    question: "Why didn't the boundary catch my error?",
    answer: clientSideWarning,
  },
  {
    id: "react-types-mismatch",
    question: (
      <>
        <code>ErrorBoundary</code> cannot be used as a JSX component
      </>
    ),
    answer: (
      <>
        <p>
          This error can be caused by incompatible or multiple versions of{" "}
          <code>react</code> and <code>@types/react</code>. Version 6 of this
          library supports React 18 and 19. Ensure that{" "}
          <code>@types/react</code> uses the same major version as React. For
          example, in a React 18 project:
        </p>
        <Code html={htmlInstallTypes} />
        <p>
          If your project uses <code>@types/react-dom</code>, update it to the
          same major version in the same command. For example:
        </p>
        <Code html={htmlNpmInstallTypesWithReactDom} />
        <p>
          If the error persists, inspect the dependency tree for multiple
          versions (for example, <code>npm ls @types/react</code> or{" "}
          <code>yarn why @types/react</code>). If more than one version is
          listed, update the dependency that pulls in the other version, or
          force a single version with{" "}
          <ExternalLink href="https://docs.npmjs.com/cli/v12/configuring-npm/package-json#overrides">
            <code>overrides</code>
          </ExternalLink>{" "}
          (npm, using <code>"$@types/react"</code> as the value to match your
          direct dependency) or{" "}
          <ExternalLink href="https://yarnpkg.com/configuration/manifest#field-resolutions">
            <code>resolutions</code>
          </ExternalLink>{" "}
          (Yarn).
        </p>
      </>
    ),
  },
  {
    id: "module-resolution-error",
    question: "Unable to resolve path to module 'react-error-boundary'",
    answer: (
      <>
        <div>
          The{" "}
          <ExternalLink href="https://github.com/bvaughn/react-error-boundary/releases/tag/6.0.0">
            version 6.0
          </ExternalLink>{" "}
          release of this library switched to ESM-only to better work with
          modern JavaScript tooling.
        </div>
        <div>
          If your project uses a framework or runtime that does not yet support
          ES Modules (like{" "}
          <ExternalLink href="https://github.com/expo/expo/issues/30323">
            Expo
          </ExternalLink>{" "}
          or{" "}
          <ExternalLink href="https://github.com/facebook/hermes/discussions/1391">
            Hermes
          </ExternalLink>
          ) then you should use version 5 of this library. There are no major
          API differences between these two versions other than ESM support.
        </div>
      </>
    ),
  },
];
