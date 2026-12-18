import { EventEmitter } from 'events';
import type { Response } from 'express';
import type { ReportWithRelations } from '../repositories/report.repository.js';

export interface SSEClient {
  id: string;
  res: Response;
}

class EventService extends EventEmitter {
  private clients: Map<string, Response> = new Map();

  constructor() {
    super();
    // Allow unlimited listeners for event hub
    this.setMaxListeners(0);
  }

  /**
   * Register a new client for Server-Sent Events (SSE).
   */
  public subscribe(clientId: string, res: Response): void {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable proxy buffering (e.g. Nginx)
    res.flushHeaders?.();

    this.clients.set(clientId, res);

    // Initial connection handshake event
    this.sendToClient(res, 'connected', {
      clientId,
      timestamp: new Date().toISOString(),
    });

    // Send periodic 25-second heartbeat ping to prevent connection timeouts
    const heartbeat = setInterval(() => {
      if (!this.clients.has(clientId)) {
        clearInterval(heartbeat);
        return;
      }
      this.sendToClient(res, 'ping', { time: Date.now() });
    }, 25_000);

    // Cleanup when client disconnects
    res.on('close', () => {
      clearInterval(heartbeat);
      this.clients.delete(clientId);
    });
  }

  /**
   * Broadcast an event payload to all active SSE subscribers.
   */
  public broadcast(eventName: string, data: unknown): void {
    const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const [clientId, res] of this.clients.entries()) {
      try {
        res.write(payload);
      } catch {
        this.clients.delete(clientId);
      }
    }
  }

  private sendToClient(res: Response, eventName: string, data: unknown): void {
    try {
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    } catch {
      // Ignore write error on closed socket
    }
  }

  /**
   * Triggered when an incident report is approved & verified by an admin.
   */
  public emitReportVerified(report: ReportWithRelations): void {
    this.broadcast('report:verified', report);
  }

  /**
   * Triggered when a vote (upvote/downvote) is cast on an incident report.
   */
  public emitReportVoted(report: ReportWithRelations): void {
    this.broadcast('report:voted', {
      id: report.id,
      upvotes: report.upvotes,
      downvotes: report.downvotes,
    });
  }

  /**
   * Triggered when a new report is submitted (for Admin realtime queue).
   */
  public emitReportCreated(report: ReportWithRelations): void {
    this.broadcast('report:created', {
      id: report.id,
      status: report.status,
      createdAt: report.createdAt,
    });
  }

  public getConnectedClientsCount(): number {
    return this.clients.size;
  }
}

export const eventService = new EventService();
