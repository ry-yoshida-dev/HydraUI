import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";

import { ProtocolError } from "../src/protocol/ProtocolError.js";
import type { ServerMessage } from "../src/protocol/ServerMessage.js";
import type { ConfigSocket } from "../src/transport/ConfigSocket.js";
import type { TransportState } from "../src/transport/TransportState.js";
import type { TransportListener } from "../src/transport/TransportListener.js";
import { WebSocketConfigTransport } from "../src/transport/WebSocketConfigTransport.js";
import type { WebSocketConfigTransportOptions } from "../src/transport/WebSocketConfigTransportOptions.js";

/** What the fake hands every listener: each takes the part it reads. */
interface FakeEvent {
  readonly data: unknown;
  readonly reason: string;
}

/** Socket the test opens, closes and sends messages through. */
class FakeSocket implements ConfigSocket {
  static readonly created: FakeSocket[] = [];
  readyState: number = 0;
  readonly sent: string[] = [];
  private readonly listeners: { readonly type: string; readonly listener: (event: FakeEvent) => void }[] = [];

  constructor(readonly url: string) {
    FakeSocket.created.push(this);
  }

  addEventListener(type: "open", listener: () => void): void;
  addEventListener(type: "message", listener: (event: { readonly data: unknown }) => void): void;
  addEventListener(type: "close", listener: (event: { readonly reason: string }) => void): void;
  addEventListener(type: string, listener: (event: FakeEvent) => void): void {
    this.listeners.push({ type, listener });
  }

  send(data: string): void {
    this.sent.push(data);
  }

  close(): void {
    this.readyState = 3;
  }

  accept(): void {
    this.readyState = 1;
    this.dispatch("open", { data: undefined, reason: "" });
  }

  drop(reason: string = ""): void {
    this.readyState = 3;
    this.dispatch("close", { data: undefined, reason });
  }

  deliver(data: unknown): void {
    this.dispatch("message", { data, reason: "" });
  }

  private dispatch(type: string, event: FakeEvent): void {
    for (const registered of this.listeners) {
      if (registered.type === type) {
        registered.listener(event);
      }
    }
  }
}

function transportOf(options: Partial<WebSocketConfigTransportOptions> = {}): WebSocketConfigTransport {
  return new WebSocketConfigTransport({ url: "ws://localhost:8766", createSocket: (url: string) => new FakeSocket(url), ...options });
}

const COMPOSE = { type: "compose", requestId: 1 } as const;

describe("WebSocketConfigTransport", () => {
  let states: TransportState[];
  let messages: ServerMessage[];
  let errors: Error[];
  let listener: TransportListener;

  beforeEach(() => {
    mock.timers.enable({ apis: ["setTimeout"] });
    FakeSocket.created.length = 0;
    states = [];
    messages = [];
    errors = [];
    listener = {
      onMessage: (message: ServerMessage) => messages.push(message),
      onStateChange: (state: TransportState) => states.push(state),
      onProtocolError: (error: Error) => errors.push(error),
    };
  });

  afterEach(() => {
    mock.timers.reset();
  });

  function socket(index: number): FakeSocket {
    const found: FakeSocket | undefined = FakeSocket.created[index];
    assert.ok(found !== undefined, `socket ${index} was not created`);
    return found;
  }

  it("connects, sends while open and passes messages on", () => {
    const transport: WebSocketConfigTransport = transportOf();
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
    const transport: WebSocketConfigTransport = transportOf();
    transport.open(listener);
    socket(0).accept();
    socket(0).deliver("not json");
    socket(0).deliver(JSON.stringify({ type: "unknown" }));
    socket(0).deliver(new ArrayBuffer(1));
    assert.equal(errors.length, 3);
    assert.ok(errors.every((error: Error) => error instanceof ProtocolError));
    assert.deepEqual(messages, []);
    assert.equal(transport.send(COMPOSE), true);
  });

  it("reconnects with delays doubling up to the maximum, and starts over once connected", () => {
    const transport: WebSocketConfigTransport = transportOf({ initialRetryMilliseconds: 100, maximumRetryMilliseconds: 300 });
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
    const delays: number[] = states.flatMap((state: TransportState) => (state.kind === "closed" ? [state.retryInMilliseconds] : []));
    assert.deepEqual(delays, [100, 200, 300, 100]);
    assert.deepEqual(states[3], { kind: "closed", reason: "refused", retryInMilliseconds: 200 });
    assert.deepEqual(states[1], { kind: "closed", reason: "Cannot reach ws://localhost:8766/", retryInMilliseconds: 100 });
  });

  it("stops reconnecting when closed, and opens again", () => {
    const transport: WebSocketConfigTransport = transportOf({ initialRetryMilliseconds: 100 });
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

  it("ignores the close of a socket it closed, once opened again", () => {
    const transport: WebSocketConfigTransport = transportOf({ initialRetryMilliseconds: 100 });
    transport.open(listener);
    socket(0).accept();
    transport.close();
    transport.open(listener);
    socket(1).accept();
    states.length = 0;
    socket(0).drop("stale");
    mock.timers.tick(1000);
    assert.deepEqual(states, []);
    assert.equal(FakeSocket.created.length, 2);
    assert.equal(transport.send(COMPOSE), true);
  });

  it("keeps the access token out of the reason it shows", () => {
    const transport: WebSocketConfigTransport = transportOf({ url: "wss://example.test:8766/socket?token=secret#part" });
    transport.open(listener);
    socket(0).drop();
    assert.deepEqual(states[1], { kind: "closed", reason: "Cannot reach wss://example.test:8766/socket", retryInMilliseconds: 500 });
  });

  it("refuses URLs that are no socket address and delays out of order", () => {
    assert.throws(() => new WebSocketConfigTransport({ url: " " }), SyntaxError);
    assert.throws(() => new WebSocketConfigTransport({ url: "localhost:8766" }), SyntaxError);
    assert.throws(() => new WebSocketConfigTransport({ url: "http://localhost:8766" }), SyntaxError);
    assert.throws(() => new WebSocketConfigTransport({ url: "/socket" }), SyntaxError);
    assert.throws(() => new WebSocketConfigTransport({ url: "ws://x", initialRetryMilliseconds: 0 }), RangeError);
    assert.throws(
      () => new WebSocketConfigTransport({ url: "ws://x", initialRetryMilliseconds: 500, maximumRetryMilliseconds: 100 }),
      RangeError,
    );
  });
});
