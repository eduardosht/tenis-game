import { expect, it } from "vitest";
import { createPrivateStateChannel } from "./private-state.js";

it("isolates rooms and delivers only the newest pending private snapshot once", () => {
  const a = createPrivateStateChannel();
  const b = createPrivateStateChannel();
  const seen: unknown[] = [];
  a.receive(1);
  b.receive(99);
  a.receive(2);
  const unsubscribe = a.subscribe(message => seen.push(message));
  a.receive(3);
  unsubscribe();
  expect(seen).toEqual([2, 3]);
  a.receive(4);
  expect(seen).toEqual([2, 3]);
  a.subscribe(message => seen.push(message))();
  a.subscribe(message => seen.push(message))();
  expect(seen).toEqual([2, 3, 4]);
});
