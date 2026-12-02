import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";

import type { ServerMessage } from "../src/protocol/ServerMessage.js";
import type { ConnectionState } from "../src/transport/ConnectionState.js";
import type { TransportListener } from "../src/transport/TransportListener.js";
import { WebSocketConfigTransport } from "../src/transport/WebSocketConfigTransport.js";

/** WebSocket the test opens, closes and sends messages through. */
class FakeSocket extends EventTarget {
  static readonly OPEN: number = 1;
  static readonly created: FakeSocket[] = [];
  readyState: number = 0;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    FakeSocket.created.push(this);
  }

  send(data: string): void {
    this.sent.push(data);
  }

  close(): void {
    this.readyState = 3;
  }

  accept(): void {
    this.readyState = FakeSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  drop(reason: string = ""): void {
    this.readyState = 3;
    const event: Event = new Event("close");
    Object.defineProperty(event, "reason", { value: reason });
    this.dispatchEvent(event);
  }

  deliver(data: unknown): void {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }
}

const COMPOSE = { type: "compose", requestId: 1, selection: { groups: {}, values: {} } } as const;

describe("WebSocketConfigTransport", () => {
  const original: typeof WebSocket = globalThis.WebSocket;
  let states: ConnectionState[];
  let messages: ServerMessage[];
  let errors: Error[];
  let listener: TransportListener;

  beforeEach(() => {
    mock.timers.enable({ apis: ["setTimeout"] });
    FakeSocket.created.length = 0;
    globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket;
    states = [];
    messages = [];
    errors = [];
    listener = {
      onMessage: (message: ServerMessage) => messages.push(message),
      onStateChange: (state: ConnectionState) => states.push(state),
      onProtocolError: (error: Error) => errors.push(error),
    };
  });

  afterEach(() => {
    globalThis.WebSocket = original;
    mock.timers.reset();
  });

  function socket(index: number): FakeSocket {
    const found: FakeSocket | undefined = FakeSocket.created[index];
    assert.ok(found !== undefined, `socket ${index} was not created`);
    return found;
  }

  it("connects, sends while open and passes messages on", () => {
    const transport: WebSocketConfigTransport = new WebSocketConfigTransport({ url: "ws://localhost:8766" });
    transport.open(listener);
    assert.equal(transport.send(COMPOSE), false);
    socket(0).accept();
    assert.equal(transport.send(COMPOSE), true);
    assert.deepEqual(socket(0).sent, [JSON.stringify(COMPOSE)]);
    socket(0).deliver(JSON.stringify({ type: "changed", requestId: null, paths: ["a.yaml"] }));
    assert.deepEqual(messages, [{ type: "changed", requestId: null, paths: ["a.yaml"] }]);
    assert.deepEqual(states, [{ kind: "connecting" }, { kind: "open" }]);
  });

  it("reports messages it cannot read and stays open", () => {
    const transport: WebSocketConfigTransport = new WebSocketConfigTransport({ url: "ws://localhost:8766" });
    transport.open(listener);
    socket(0).accept();
    socket(0).deliver("not json");
    socket(0).deliver(JSON.stringify({ type: "unknown" }));
    socket(0).deliver(new ArrayBuffer(1));
    assert.equal(errors.length, 3);
    assert.deepEqual(messages, []);
    assert.equal(transport.send(COMPOSE), true);
  });

  it("reconnects with delays doubling up to the maximum, and starts over once connected", () => {
    const transport: WebSocketConfigTransport = new WebSocketConfigTransport({
      url: "ws://localhost:8766",
      initialRetryMilliseconds: 100,
      maximumRetryMilliseconds: 300,
    });
    transport.open(listener);
    socket(0).drop();
    mock.timers.tick(99);
    assert.equal(FakeSocket.created.length, 1);
    mock.timers.tick(1);
    socket(1).drop("refused");
    mock.timers.tick(200);
    socket(2).drop();
    mock.timers.tick(300);
    socket(3).accept();
    socket(3).drop();
    const delays: number[] = states.flatMap((state: ConnectionState) => (state.kind === "closed" ? [state.retryInMilliseconds] : []));
    assert.deepEqual(delays, [100, 200, 300, 100]);
    assert.deepEqual(states[3], { kind: "closed", reason: "refused", retryInMilliseconds: 200 });
    assert.deepEqual(states[1], { kind: "closed", reason: "Cannot reach ws://localhost:8766", retryInMilliseconds: 100 });
  });

  it("stops reconnecting when closed, and opens again", () => {
    const transport: WebSocketConfigTransport = new WebSocketConfigTransport({ url: "ws://localhost:8766", initialRetryMilliseconds: 100 });
    transport.open(listener);
    socket(0).drop();
    transport.close();
    mock.timers.tick(1000);
    assert.equal(FakeSocket.created.length, 1);
    transport.open(listener);
    assert.equal(FakeSocket.created.length, 2);
    assert.throws(
      () => transport.open(listener),
      (error: unknown) => error instanceof DOMException && error.name === "InvalidStateError",
    );
  });

  it("refuses an empty URL and delays out of order", () => {
    assert.throws(() => new WebSocketConfigTransport({ url: " " }), RangeError);
    assert.throws(() => new WebSocketConfigTransport({ url: "ws://x", initialRetryMilliseconds: 0 }), RangeError);
    assert.throws(
      () => new WebSocketConfigTransport({ url: "ws://x", initialRetryMilliseconds: 500, maximumRetryMilliseconds: 100 }),
      RangeError,
    );
  });
});
