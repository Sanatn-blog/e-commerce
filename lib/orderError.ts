// A problem the customer can act on. `body` is sent to the browser as is.
export class OrderError extends Error {
  constructor(
    message: string,
    public status = 400,
    public body: Record<string, unknown> = {}
  ) {
    super(message);
  }
}
