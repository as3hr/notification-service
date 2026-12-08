import Router from 'express';
import { handleCallback } from './callback.controller';

const router = Router();

router.post('/callback', handleCallback);

export { router as callbackRouter };