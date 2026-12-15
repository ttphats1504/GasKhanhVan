import { RequestHandler } from 'express';

export const requireOrderSecret: RequestHandler = (req, res, next) => {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret || secret === 'default-secret' || req.get('x-webhook-secret') !== secret) {
    res.sendStatus(401);
    return;
  }
  next();
};
