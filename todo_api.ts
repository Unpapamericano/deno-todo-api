interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

// One handler owns one task list. Tests can create a fresh list for each case.
export function createHandler() {
  const todos: Todo[] = [
    { id: 1, title: "Learn Deno", completed: false },
    { id: 2, title: "Build an API", completed: false },
  ];

  return async (request: Request): Promise<Response> => {
    if (new URL(request.url).pathname !== "/todos") {
      return Response.json({ error: "Route not found." }, { status: 404 });
    }
    if (request.method === "GET") return Response.json(todos);
    if (request.method !== "POST") {
      return Response.json({ error: "Use GET or POST." }, {
        status: 405,
        headers: { Allow: "GET, POST" },
      });
    }
    const mediaType = request.headers.get("content-type")?.split(";")[0].trim()
      .toLowerCase();
    if (mediaType !== "application/json") {
      return Response.json({ error: "Supply a JSON object." }, { status: 415 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON." }, { status: 400 });
    }
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    if (!title || title.length > 200) {
      return Response.json({
        error: "Supply a title between 1 and 200 characters.",
      }, { status: 400 });
    }
    const task = { id: todos.length + 1, title, completed: false };
    todos.push(task);
    return Response.json(task, { status: 201 });
  };
}

if (import.meta.main) {
  Deno.serve({ hostname: "127.0.0.1", port: 3000 }, createHandler());
}
