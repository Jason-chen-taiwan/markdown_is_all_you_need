/** Shared broadcast function type — passed to routes that emit WebSocket events */
export type Broadcast = (data: object) => void;
