import type { Page } from "@playwright/test";

/** Holds the page's next renders, which React queues as port messages, until the returned function is called. */
export async function holdRender(page: Page) {
  await page.evaluate(() => {
    const html = document.documentElement.dataset;
    const post = MessagePort.prototype.postMessage as (message: unknown) => void;
    html.render = "held";
    MessagePort.prototype.postMessage = function (this: MessagePort, message: unknown) {
      const send = () => (html.render ? void setTimeout(send) : post.call(this, message));
      send();
    };
  });
  return () => page.evaluate(() => delete document.documentElement.dataset.render);
}
