declare const module: any;
import express from 'express';
import { rootHandler } from './api/root';
async function bootstrap() {
  const app = express();
  app.get('/', rootHandler);
  const server = app.listen(4050, () => console.log('Listening on http://localhost:4050'));
  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(() => server.close());
  }
}
bootstrap().catch(e => console.error(e));
