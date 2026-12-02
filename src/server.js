import 'dotenv/config';

import app from './app.js';

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Servicio de reportes activo en el puerto ${PORT}`);
});
