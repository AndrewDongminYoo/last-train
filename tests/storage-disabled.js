"use strict";

// Simulate the SecurityError thrown by browsers with storage disabled for local files.
Object.defineProperty(window, "localStorage", {
  get() {
    throw new DOMException("Storage disabled", "SecurityError");
  },
});
