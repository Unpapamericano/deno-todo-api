import { createHandler } from "./todo_api.ts";

function expect(actual: unknown, expected: unknown) {
  if (actual !== expected) {
    throw new Error(`Expected ${expected}, received ${actual}`);
  }
}

const url = "http://localhost/todos";
function post(body: string, type = "application/json") {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": type },
    body,
  });
}

Deno.test("creates a task and lists it in the same handler", async () => {
  const handle = createHandler();
  const response = await handle(
    post('{"title":"  Review stock variance  ","id":99}'),
  );
  expect(response.status, 201);
  const task = await response.json();
  expect(task.id, 3);
  expect(task.title, "Review stock variance");
  expect(task.completed, false);
  const list = await (await handle(new Request(url))).json();
  expect(list.length, 3);
  expect(list[2].id, task.id);
  expect(list[2].title, task.title);
  const fresh = createHandler();
  expect((await (await fresh(new Request(url))).json()).length, 2);
});

Deno.test("rejects malformed or invalid input without changing the list", async () => {
  const handle = createHandler();
  for (
    const body of [
      "{",
      "null",
      "[]",
      '{"title":3}',
      '{"title":" "}',
      JSON.stringify({ title: "a".repeat(201) }),
    ]
  ) {
    expect((await handle(post(body))).status, 400);
  }
  expect((await handle(post("hello", "text/plain"))).status, 415);
  expect((await (await handle(new Request(url))).json()).length, 2);
});

Deno.test("reports unknown routes and supported methods", async () => {
  const handle = createHandler();
  expect((await handle(new Request("http://localhost/missing"))).status, 404);
  const response = await handle(new Request(url, { method: "DELETE" }));
  expect(response.status, 405);
  expect(response.headers.get("allow"), "GET, POST");
});
