import { Elysia } from 'elysia'

import UploadsController from '../controllers/dashboard/UploadsController'

/** Public on purpose: `<img>` and `<video>` tags cannot send the bearer token. File names are random and unguessable. */
export const uploadsRoutes = new Elysia({ prefix: '/uploads' }).get('/:folder/:fileName', UploadsController.show)
