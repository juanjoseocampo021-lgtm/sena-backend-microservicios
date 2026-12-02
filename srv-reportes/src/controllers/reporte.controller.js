import { asyncHandler } from '../utils/errors.js';
import { generarReportePersonas } from '../services/reporte.service.js';

function dateStamp(date) {
  return date.toISOString().slice(0, 10);
}

export const getPersonasReport = asyncHandler(async (req, res) => {
  const { buffer } = await generarReportePersonas({
    token: req.token,
    accountEmail: req.user.email
  });

  const filename = `reporte_personas_${dateStamp(new Date())}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${filename}"`
  );
  res.setHeader('Content-Length', buffer.length);

  return res.status(200).end(buffer);
});
