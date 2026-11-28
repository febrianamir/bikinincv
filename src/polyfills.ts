// Polyfills for built-ins that dependencies use but older browsers lack.
// Imported first by the app (main.tsx) and by the pdf.js worker wrapper.

// Promise.withResolvers (Chrome 119, Firefox 121, Safari 17.4) is used by
// pdf.js, including its legacy build, which doesn't polyfill it.
const PromiseCtor = Promise as unknown as { withResolvers?: unknown }
if (typeof PromiseCtor.withResolvers !== "function") {
  Object.defineProperty(Promise, "withResolvers", {
    configurable: true,
    writable: true,
    value: function withResolvers<T>(this: PromiseConstructor) {
      let resolve!: (value: T | PromiseLike<T>) => void
      let reject!: (reason?: unknown) => void
      const promise = new this<T>((res, rej) => {
        resolve = res
        reject = rej
      })
      return { promise, resolve, reject }
    },
  })
}

export {}
