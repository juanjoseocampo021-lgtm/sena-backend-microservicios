import 'dotenv/config';

import app from './app.js';
import { registerEventListeners } from './events/listeners.js';

registerEventListeners();

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Servicio de autenticación activo en el puerto ${PORT}`);
});
