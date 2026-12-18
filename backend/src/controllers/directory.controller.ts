import type { RequestHandler } from 'express';
import type { DirectoryService } from '../services/directory.service.js';
import type {
  DirectoryQueryInput,
  DirectoryEntryIdParamInput,
  SuggestEditInput,
} from '../schemas/directory.schema.js';

export class DirectoryController {
  constructor(private readonly svc: DirectoryService) {}

  getEntries: RequestHandler = async (req, res, next) => {
    try {
      const query = req.query as unknown as DirectoryQueryInput;
      const data = await this.svc.getEntries(query);
      res.status(200).json({ success: true, data });
    } catch (err) { next(err); }
  };

  suggestEdit: RequestHandler = async (req, res, next) => {
    try {
      const { id } = req.params as unknown as DirectoryEntryIdParamInput;
      const body = req.body as SuggestEditInput;
      const data = await this.svc.suggestEdit(id, body);
      res.status(201).json({ success: true, data });
    } catch (err) { next(err); }
  };
}
