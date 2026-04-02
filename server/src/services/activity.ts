/**
 * In-memory activity ring buffer.
 * Stores the last MAX_EVENTS events; no persistence needed for local mode.
 */

export type ActivityEntityType = 'task' | 'epic' | 'sprint' | 'component' | 'bug';
export type ActivityAction = 'created' | 'updated' | 'deleted' | 'commented' | 'status_changed';

export interface ActivityEvent {
  id: string;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string;
  entityTitle: string;
  actor?: string;
  detail?: string;       // e.g. "backlog → in-progress"
  timestamp: string;     // ISO 8601
}

const MAX_EVENTS = 200;
const events: ActivityEvent[] = [];
let counter = 0;

export function recordActivity(
  action: ActivityAction,
  entityType: ActivityEntityType,
  entityId: string,
  entityTitle: string,
  opts?: { actor?: string; detail?: string }
): ActivityEvent {
  const event: ActivityEvent = {
    id: `act-${++counter}`,
    action,
    entityType,
    entityId,
    entityTitle,
    actor: opts?.actor,
    detail: opts?.detail,
    timestamp: new Date().toISOString(),
  };
  events.push(event);
  if (events.length > MAX_EVENTS) {
    events.splice(0, events.length - MAX_EVENTS);
  }
  return event;
}

export function getRecentActivity(limit = 50): ActivityEvent[] {
  return events.slice(-limit).reverse();
}

export function clearActivity(): void {
  events.length = 0;
}
