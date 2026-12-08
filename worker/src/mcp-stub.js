/* mppx can optionally use the MCP SDK's error type for MCP-tool payments. The tip jar is plain HTTP,
   so this tiny stand-in keeps the SDK out of the Worker bundle. */
export class McpError extends Error { constructor(code, message, data) { super(message); this.code = code; this.data = data; } }
export const ErrorCode = {};
