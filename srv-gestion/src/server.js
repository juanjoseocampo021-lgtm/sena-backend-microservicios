import 'dotenv/config';

import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servicio de gestión de personal activo en el puerto ${PORT}`);
});
