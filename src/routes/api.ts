import express from 'express';
import * as ApiController from '../controller/ApiController';
import { validParam } from '../lib/validParam';

const apiRoutes = express.Router();

apiRoutes.param('slug', validParam(/^[\w-]{1,100}$/));
apiRoutes.param('tag', validParam(/^[%.\w-]{1,100}$/, encodeURIComponent));

apiRoutes.get('/', ApiController.getPosts);
apiRoutes.get('/:slug', ApiController.getSinglePost);
apiRoutes.get('/tag/:tag', ApiController.getPostsByTag);

export default apiRoutes;