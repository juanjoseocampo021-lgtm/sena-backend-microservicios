import { fetchPersonasCompletas } from './gestion.client.js';
import { generatePersonasPdf } from './pdf.service.js';

/**
 * Patrón Facade: un solo método (generarReportePersonas) coordina la
 * consulta al servicio de gestión y la construcción del PDF, ocultando
 * la complejidad al controlador.
 */
export async function generarReportePersonas({ token, accountEmail }) {
  const personas = await fetchPersonasCompletas(token);
  const buffer = await generatePersonasPdf({ personas, accountEmail });

  return {
    buffer,
    total: personas.length
  };
}
