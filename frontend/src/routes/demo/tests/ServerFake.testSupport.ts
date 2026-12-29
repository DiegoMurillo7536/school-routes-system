/** A request the page sent to the server, in the parts a test can check. */
export interface ReceivedRequest {
  method: string;
  path: string;
  contentType: string | null;
  body: unknown;
}

/** An answer of the server: its status and its JSON body. */
export interface ServerAnswer {
  status: number;
  body: unknown;
}

/** Stands in for the server at the network boundary: it replaces window.fetch, records every request and gives the answer the test chose. */
export class ServerFake {
  /** The content type of a JSON body. */
  static readonly JSON_TYPE = "application/json";

  /** Every request received since the last reset, in order. */
  private static readonly received: Request[] = [];

  /** The function that puts the original window.fetch back, or null while no fake is in use. */
  private static restore: (() => void) | null = null;

  /** Answer every request from now on with that status and JSON body. */
  static answer(status: number, body: unknown) {
    ServerFake.replaceFetch(() =>
      Promise.resolve(Response.json(body, { status })),
    );
  }

  /** Answer each request from now on with the answer listed under its method and its path with its query, such as "GET /api/companies?with_buses=true"; if there is none, with the one under its method and path alone, such as "GET /api/companies"; or with 404 if neither is listed. */
  static answerEach(answers: Record<string, ServerAnswer>) {
    ServerFake.replaceFetch(({ method, url }) => {
      const { pathname, search } = new URL(url);
      const { status, body } = answers[`${method} ${pathname}${search}`] ??
        answers[`${method} ${pathname}`] ?? { status: 404, body: {} };
      return Promise.resolve(Response.json(body, { status }));
    });
  }

  /** Make every request from now on fail as fetch does when the network is down. */
  static loseConnection() {
    ServerFake.replaceFetch(() =>
      Promise.reject(new TypeError("Failed to fetch")),
    );
  }

  /** Return what the page sent so far, with each JSON body parsed and any other body as text. */
  static receivedRequests(): Promise<ReceivedRequest[]> {
    return Promise.all(ServerFake.received.map(ServerFake.describe));
  }

  /** Put the original window.fetch back and forget the received requests. */
  static reset() {
    ServerFake.restore?.();
    ServerFake.restore = null;
    ServerFake.received.splice(0);
  }

  /** Replace window.fetch with one that records the request and then responds to it, remembering the original only the first time. */
  private static replaceFetch(respond: (request: Request) => Promise<Response>) {
    const original = window.fetch;
    ServerFake.restore ??= () => {
      window.fetch = original;
    };
    /** Record the request, resolving its address against the open page as a browser does, and respond. */
    window.fetch = (input, init) => {
      const request =
        input instanceof Request
          ? new Request(input, init)
          : new Request(new URL(input, window.location.href), init);
      ServerFake.received.push(request);
      return respond(request);
    };
  }

  /** Read the parts of a request a test can check, leaving the request itself unread so it can be described again. */
  private static async describe(
    this: void,
    request: Request,
  ): Promise<ReceivedRequest> {
    const contentType = request.headers.get("Content-Type");
    const text = await request.clone().text();
    const isJson = contentType?.startsWith(ServerFake.JSON_TYPE) ?? false;
    return {
      method: request.method,
      path: new URL(request.url).pathname,
      contentType,
      body: isJson ? JSON.parse(text) : text,
    };
  }
}
