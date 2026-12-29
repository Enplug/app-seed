const original = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = (() => null) as typeof original;
afterAll(() => {
  HTMLCanvasElement.prototype.getContext = original;
});
