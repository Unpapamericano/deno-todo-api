# Deno task intake API in TypeScript

A local HTTP service for recording short tasks. This working version of Doncho Panayotov's Deno prototype uses the standard Request and Response APIs. A client submits a title and receives a server-assigned ID. Each process starts with two fictional tasks.

## Reproduce the workflow

Use Deno 2. Run the tests without network permissions, then start the server with access to one loopback address.

```sh
deno test
deno run --allow-net=127.0.0.1:3000 todo_api.ts
```

Open [the task list](http://127.0.0.1:3000/todos). To create a task in PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3000/todos -ContentType application/json -Body '{"title":"Review stock variance"}'
```

The first successful submission receives ID 3 and HTTP 201. Reading the list again returns the new task. Invalid JSON or an empty title receives HTTP 400, an unsupported media type receives 415 and an unsupported method receives 405.

## Apply the pattern

A data analyst could use this contract to test the handoff of a synthetic stock discrepancy to a review queue. The handler owns its list, so each test can exercise a complete request sequence with fresh state. IDs and completion status are assigned by the server.

This example stores data in memory and resets on restart. A shared operational queue would need persistence, authenticated access, request size limits and a duplicate-submission policy. No real business system is connected.

[HTTP implementation](todo_api.ts) · [Contract tests](todo_api_test.ts) · [Deno test documentation](https://docs.deno.com/runtime/test/)
