import {
  createRef,
  type PropsWithChildren,
  type ReactElement,
  type RefObject,
} from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { assert } from "../utils/assert";
import { ErrorBoundary } from "./ErrorBoundary";
import type {
  ErrorBoundaryPropsWithComponent,
  ErrorBoundaryPropsWithFallback,
  ErrorBoundaryPropsWithRender,
  FallbackProps,
  OnErrorCallback,
} from "../types";
import { getErrorMessage } from "../utils/getErrorMessage";

describe("ErrorBoundary", () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let shouldThrow = true;
  let valueToThrow: unknown;

  beforeEach(() => {
    // @ts-expect-error This is a React internal
    global.IS_REACT_ACT_ENVIRONMENT = true;

    // Don't clutter the console with expected error text
    vi.spyOn(console, "error").mockImplementation(() => {
      // No-op
    });

    container = document.createElement("div");
    root = createRoot(container);
    shouldThrow = false;
    valueToThrow = new Error("💥💥💥");
  });

  function MaybeThrows({ children }: PropsWithChildren) {
    if (shouldThrow) {
      throw valueToThrow;
    }
    return children;
  }

  it("should render children", () => {
    const container = document.createElement("div");
    const root = createRoot(container);
    act(() => {
      root.render(
        <ErrorBoundary fallback={<div>Error</div>}>
          <MaybeThrows>Content</MaybeThrows>
        </ErrorBoundary>,
      );
    });

    expect(container.textContent).toBe("Content");
  });

  describe("fallback props", () => {
    let errorBoundaryRef: RefObject<ErrorBoundary | null>;

    beforeEach(() => {
      errorBoundaryRef = createRef<ErrorBoundary | null>();
    });

    function render(props: Omit<ErrorBoundaryPropsWithFallback, "fallback">) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} fallback="Error" ref={errorBoundaryRef}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        );
      });
    }

    it('should call "onError" prop if one is provided', () => {
      shouldThrow = true;

      const onError: Mock<OnErrorCallback> = vi.fn();

      render({ onError });

      expect(onError).toHaveBeenCalledTimes(1);
      expect(getErrorMessage(onError.mock.calls[0][0])).toEqual("💥💥💥");
    });

    it('should call "onReset" when boundary reset via imperative API', () => {
      shouldThrow = true;

      const onReset: Mock<(...args: unknown[]) => unknown> = vi.fn();

      render({ onReset });
      expect(onReset).not.toHaveBeenCalled();

      act(() => errorBoundaryRef.current?.resetErrorBoundary("abc", 123));

      expect(onReset).toHaveBeenCalledTimes(1);
    });

    it('should call "onReset" when boundary reset via "resetKeys"', () => {
      shouldThrow = false;

      const onReset: Mock<(...args: unknown[]) => unknown> = vi.fn();

      render({ onReset, resetKeys: [1] });
      expect(onReset).not.toHaveBeenCalled();

      // It should not be called if the keys change without an error
      render({ onReset, resetKeys: [2] });
      expect(onReset).not.toHaveBeenCalled();

      shouldThrow = true;

      render({ onReset, resetKeys: [2] });
      expect(onReset).not.toHaveBeenCalled();

      shouldThrow = false;

      render({ onReset, resetKeys: [3] });
      expect(onReset).toHaveBeenCalledTimes(1);
    });
  });

  describe('"fallback" element', () => {
    function render(
      props: Omit<ErrorBoundaryPropsWithFallback, "fallback"> = {},
    ) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} fallback={<div>Error</div>}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        );
      });
    }

    it("should render fallback in the event of an error", () => {
      shouldThrow = true;
      render();
      expect(container.textContent).toBe("Error");
    });

    it("should re-render children if boundary is reset reset keys", () => {
      shouldThrow = true;
      render({ resetKeys: [1] });

      shouldThrow = false;
      expect(container.textContent).toBe("Error");

      render({ resetKeys: [2] });
      expect(container.textContent).toBe("Content");
    });

    it("should reset when a sparse resetKeys entry gains a value", () => {
      const sparseKeys = new Array<unknown>(1);
      const onReset = vi.fn();

      shouldThrow = true;
      render({ onReset, resetKeys: sparseKeys });
      expect(container.textContent).toBe("Error");

      shouldThrow = false;
      render({ onReset, resetKeys: [undefined] });
      expect(onReset).not.toHaveBeenCalled();

      render({ onReset, resetKeys: sparseKeys });
      expect(onReset).not.toHaveBeenCalled();

      render({ onReset, resetKeys: ["loaded"] });
      expect(onReset).toHaveBeenCalledWith({
        next: ["loaded"],
        prev: sparseKeys,
        reason: "keys",
      });
      expect(container.textContent).toBe("Content");
    });

    it("should catch errors thrown again after reset", () => {
      shouldThrow = true;
      render({ resetKeys: [1] });
      expect(container.textContent).toBe("Error");

      render({ resetKeys: [2] });
      expect(container.textContent).toBe("Error");
    });

    it("should render a null fallback if specified", () => {
      shouldThrow = true;
      act(() => {
        root.render(
          <ErrorBoundary fallback={null}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        );
      });
      expect(container.textContent).toBe("");
    });

    it("should accept an explicit undefined fallback and log an error", () => {
      shouldThrow = true;
      const onError = vi.fn();
      const onOuterError = vi.fn();

      act(() => {
        root.render(
          <ErrorBoundary fallback="Outer fallback" onError={onOuterError}>
            <ErrorBoundary fallback={undefined} onError={onError}>
              <MaybeThrows>Content</MaybeThrows>
            </ErrorBoundary>
          </ErrorBoundary>,
        );
      });

      expect(container.textContent).toBe("");
      expect(onError).toHaveBeenCalledWith(valueToThrow, expect.anything());
      expect(onOuterError).not.toHaveBeenCalled();
      expect(console.error).toHaveBeenCalledWith(
        "react-error-boundary received an undefined fallback. Pass null to explicitly render nothing.",
      );
    });

    it("should still propagate errors when no fallback prop is provided", () => {
      shouldThrow = true;
      const onOuterError = vi.fn();

      act(() => {
        root.render(
          <ErrorBoundary fallback="Outer fallback" onError={onOuterError}>
            {/* @ts-expect-error Test missing fallback props from JavaScript callers. */}
            <ErrorBoundary>
              <MaybeThrows>Content</MaybeThrows>
            </ErrorBoundary>
          </ErrorBoundary>,
        );
      });

      expect(container.textContent).toBe("Outer fallback");
      expect(onOuterError).toHaveBeenCalledWith(
        valueToThrow,
        expect.anything(),
      );
      expect(console.error).toHaveBeenCalledWith(
        "react-error-boundary requires either a fallback, fallbackRender, or FallbackComponent prop",
      );
    });
  });

  describe('"FallbackComponent"', () => {
    let fallbackComponent: Mock<(props: FallbackProps) => ReactElement>;
    let lastRenderedError: unknown | null = null;
    let lastRenderedResetErrorBoundary:
      | FallbackProps["resetErrorBoundary"]
      | null = null;

    function render(
      props: Omit<ErrorBoundaryPropsWithComponent, "FallbackComponent"> = {},
    ) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} FallbackComponent={fallbackComponent}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        );
      });
    }

    beforeEach(() => {
      lastRenderedError = null;
      lastRenderedResetErrorBoundary = null;

      fallbackComponent = vi.fn();
      fallbackComponent.mockImplementation(
        ({ error, resetErrorBoundary }: FallbackProps) => {
          lastRenderedError = error;
          lastRenderedResetErrorBoundary = resetErrorBoundary;

          return <div>FallbackComponent</div>;
        },
      );
    });

    it("should render fallback in the event of an error", () => {
      shouldThrow = true;
      render();
      expect(getErrorMessage(lastRenderedError)).toBe("💥💥💥");
      expect(container.textContent).toBe("FallbackComponent");
    });

    it("should re-render children if boundary is reset via prop", () => {
      shouldThrow = true;
      render();
      expect(container.textContent).toBe("FallbackComponent");

      expect(lastRenderedResetErrorBoundary).not.toBeNull();
      act(() => {
        shouldThrow = false;
        assert(lastRenderedResetErrorBoundary !== null);
        lastRenderedResetErrorBoundary();
      });

      expect(container.textContent).toBe("Content");
    });

    it("should re-render children if boundary is reset reset keys", () => {
      shouldThrow = true;
      render({ resetKeys: [1] });
      expect(container.textContent).toBe("FallbackComponent");

      shouldThrow = false;
      render({ resetKeys: [2] });
      expect(container.textContent).toBe("Content");
    });
  });

  describe('"fallbackRender" render prop', () => {
    let lastRenderedError: unknown | null = null;
    let lastRenderedResetErrorBoundary:
      | FallbackProps["resetErrorBoundary"]
      | null = null;
    let fallbackRender: Mock<(props: FallbackProps) => ReactElement>;

    function render(
      props: Omit<ErrorBoundaryPropsWithRender, "fallbackRender"> = {},
    ) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} fallbackRender={fallbackRender}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        );
      });
    }

    beforeEach(() => {
      lastRenderedError = null;
      lastRenderedResetErrorBoundary = null;

      fallbackRender = vi.fn();
      fallbackRender.mockImplementation(
        ({ error, resetErrorBoundary }: FallbackProps) => {
          lastRenderedError = error;
          lastRenderedResetErrorBoundary = resetErrorBoundary;

          return <div>fallbackRender</div>;
        },
      );
    });

    it("should render fallback in the event of an error", () => {
      shouldThrow = true;
      render();
      expect(getErrorMessage(lastRenderedError)).toBe("💥💥💥");
      expect(fallbackRender).toHaveBeenCalled();
      expect(container.textContent).toBe("fallbackRender");
    });

    it("should re-render children if boundary is reset via prop", () => {
      shouldThrow = true;
      render();
      expect(getErrorMessage(lastRenderedError)).toBe("💥💥💥");
      expect(fallbackRender).toHaveBeenCalled();
      expect(container.textContent).toBe("fallbackRender");

      act(() => {
        shouldThrow = false;
        assert(lastRenderedResetErrorBoundary !== null);
        lastRenderedResetErrorBoundary();
      });

      expect(container.textContent).toBe("Content");
    });

    it("should re-render children if boundary is reset reset keys", () => {
      shouldThrow = true;
      render({ resetKeys: [1] });
      expect(getErrorMessage(lastRenderedError)).toBe("💥💥💥");
      expect(fallbackRender).toHaveBeenCalled();
      expect(container.textContent).toBe("fallbackRender");

      shouldThrow = false;
      render({ resetKeys: [2] });
      expect(container.textContent).toBe("Content");
    });
  });

  describe("thrown values", () => {
    let lastRenderedError: unknown | null = null;
    let lastRenderedResetErrorBoundary:
      | FallbackProps["resetErrorBoundary"]
      | null = null;
    let fallbackRender: (props: FallbackProps) => ReactElement;
    let onError: Mock<(...args: unknown[]) => unknown>;

    beforeEach(() => {
      lastRenderedError = null;
      lastRenderedResetErrorBoundary = null;

      onError = vi.fn();

      fallbackRender = ({ error, resetErrorBoundary }: FallbackProps) => {
        lastRenderedError = error;
        lastRenderedResetErrorBoundary = resetErrorBoundary;

        return <div>Error</div>;
      };
    });

    function render(
      props: Omit<
        ErrorBoundaryPropsWithRender,
        "fallbackRender" | "onError"
      > = {},
    ) {
      act(() => {
        root.render(
          <ErrorBoundary
            {...props}
            fallbackRender={fallbackRender}
            onError={onError}
          >
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        );
      });
    }

    it("should support thrown strings", () => {
      shouldThrow = true;
      valueToThrow = "String error";

      render();

      expect(lastRenderedError).toBe("String error");
      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError.mock.calls[0][0]).toEqual("String error");
      expect(container.textContent).toBe("Error");
    });

    it("should support thrown null or undefined values", () => {
      shouldThrow = true;
      valueToThrow = null;

      render();

      expect(lastRenderedError).toBe(null);
      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError.mock.calls[0][0]).toEqual(null);
      expect(container.textContent).toBe("Error");
    });

    it("should re-render children if a boundary that caught a thrown null is reset via prop", () => {
      shouldThrow = true;
      valueToThrow = null;

      render();
      expect(container.textContent).toBe("Error");

      act(() => {
        shouldThrow = false;
        assert(lastRenderedResetErrorBoundary !== null);
        lastRenderedResetErrorBoundary();
      });

      expect(container.textContent).toBe("Content");
    });

    it("should re-render children if a boundary that caught a thrown null is reset reset keys", () => {
      shouldThrow = true;
      valueToThrow = null;

      render({ resetKeys: [1] });
      expect(container.textContent).toBe("Error");

      shouldThrow = false;
      render({ resetKeys: [2] });
      expect(container.textContent).toBe("Content");
    });
  });

  // TODO Various cases with resetKeys changing (length, order, etc)
  // TODO Nested error boundaries if a fallback throws
});
