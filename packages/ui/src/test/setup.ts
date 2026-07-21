/* Browser API stubs required by framer-motion under jsdom. */

class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const g = globalThis as Record<string, unknown>;

if (!g['IntersectionObserver']) {
  g['IntersectionObserver'] = IntersectionObserverStub;
}

if (!g['ResizeObserver']) {
  g['ResizeObserver'] = ResizeObserverStub;
}

if (!g['matchMedia']) {
  g['matchMedia'] = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
