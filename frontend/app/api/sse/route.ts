import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5100/api/v1';

  let isClosed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      const sendEvent = (event: string, data: unknown) => {
        if (isClosed) return;
        try {
          const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(encoder.encode(payload));
        } catch {
          // Stream might be closed
        }
      };

      // Send initial connection event
      sendEvent('connected', { timestamp: new Date().toISOString() });

      let lastSeenReportId = '';

      const fetchLatestReports = async () => {
        if (isClosed) return;
        try {
          const res = await fetch(`${backendUrl}/reports?limit=5&offset=0`, {
            cache: 'no-store',
          });
          if (!res.ok) return;

          const json = await res.json();
          if (json.success && json.data && json.data.items) {
            const items = json.data.items;
            if (items.length > 0) {
              const newest = items[0];
              if (newest.id !== lastSeenReportId) {
                lastSeenReportId = newest.id;
                sendEvent('report', items);
              }
            }
          }
        } catch {
          // Ignore polling errors
        }
      };

      // Initial fetch
      await fetchLatestReports();

      // Poll every 10 seconds and push events
      const interval = setInterval(async () => {
        if (isClosed) {
          clearInterval(interval);
          return;
        }
        await fetchLatestReports();
      }, 10000);

      // Heartbeat every 20 seconds to keep connection alive
      const heartbeat = setInterval(() => {
        if (isClosed) {
          clearInterval(heartbeat);
          return;
        }
        sendEvent('ping', { time: Date.now() });
      }, 20000);

      request.signal.addEventListener('abort', () => {
        isClosed = true;
        clearInterval(interval);
        clearInterval(heartbeat);
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      isClosed = true;
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
