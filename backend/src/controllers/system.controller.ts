import { type Request, type Response } from 'express';

// In-memory persistent state (with default active flags)
let systemConfig = {
  broadcast: {
    enabled: false,
    message: 'Notice: System maintenance scheduled for Sunday 02:00 AM BST. Report submissions remain active.',
    level: 'WARNING' as 'INFO' | 'WARNING' | 'CRITICAL',
    updatedAt: new Date().toISOString(),
  },
  featureFlags: {
    publicSubmissions: true,
    heatmapPublicLayer: true,
    citizenFeedback: true,
    autoNlpTriage: true,
    rateLimitingStrict: true,
  },
};

export class SystemController {
  getConfig(_req: Request, res: Response): void {
    res.status(200).json({
      success: true,
      data: systemConfig,
    });
  }

  updateConfig(req: Request, res: Response): void {
    const { broadcast, featureFlags } = req.body;

    if (broadcast) {
      systemConfig.broadcast = {
        ...systemConfig.broadcast,
        ...broadcast,
        updatedAt: new Date().toISOString(),
      };
    }

    if (featureFlags) {
      systemConfig.featureFlags = {
        ...systemConfig.featureFlags,
        ...featureFlags,
      };
    }

    res.status(200).json({
      success: true,
      message: 'System configuration and broadcast state updated successfully',
      data: systemConfig,
    });
  }
}
