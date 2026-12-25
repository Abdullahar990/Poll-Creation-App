// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom has no dialog methods and no matchMedia. Reduced motion, so numbers show their final value at once.
HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
HTMLDialogElement.prototype.close = function close() { this.open = false; };
window.matchMedia = (query) => ({ matches: query.includes('reduce') && query.includes('motion'), addEventListener() {}, removeEventListener() {} });

// jsdom has no ResizeObserver; the glass kit watches the demo notice with one.
global.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
