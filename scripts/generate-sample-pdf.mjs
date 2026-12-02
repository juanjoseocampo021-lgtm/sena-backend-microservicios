/**
 * Genera un PDF de ejemplo con datos ficticios usando exactamente el
 * mismo generador del microservicio de reportes. Sirve como evidencia
 * local (docs/reporte_ejemplo.pdf) sin necesidad de base de datos.
 *
 * Uso (desde la raiz del repositorio):
 *   node scripts/generate-sample-pdf.mjs
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { generatePersonasPdf } from '../srv-reportes/src/services/pdf.service.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const telefonosBase = [
  { numero: '+573001234567', tipo: 'Celular', activo: true },
  { numero: '6015551234', tipo: 'Fijo', activo: false }
];

const perfilesBase = [
  {
    redSocialId: 1,
    redSocial: 'Instagram',
    urlPerfil: 'https://www.instagram.com/persona.ejemplo/'
  },
  {
    redSocialId: 2,
    redSocial: 'LinkedIn',
    urlPerfil: 'https://www.linkedin.com/in/persona-ejemplo/'
  }
];

const nombres = [
  ['Carlos Andrés', 'Pérez Gómez', '1998-04-15', 'Medellín'],
  ['María Fernanda', 'López Ruiz', '2001-09-22', 'Bogotá'],
  ['Daniel Felipe', 'Torres Castro', '1995-12-03', 'Cali'],
  ['Ana María', 'Gómez Núñez', '1990-01-30', 'Barranquilla'],
  ['José Luis', 'Martínez Peña', '1987-07-08', 'Cartagena'],
  ['Luisa Fernanda', 'Rodríguez Díaz', '1999-11-11', 'Pereira'],
  ['Santiago', 'Ramírez Ospina', '1993-03-19', 'Manizales'],
  ['Valentina', 'Castro Muñoz', '2002-06-25', 'Bucaramanga'],
  ['Andrés', 'Vargas Ríos', '1985-10-02', 'Cúcuta'],
  ['Camila', 'Moreno Salazar', '1996-08-14', 'Ibagué'],
  ['Sebastián', 'Hernández Gil', '1992-02-27', 'Villavicencio'],
  ['Isabella', 'Rojas Cárdenas', '2000-12-09', 'Santa Marta'],
  ['Mateo', 'Cárdenas Ortiz', '1994-05-05', 'Pasto'],
  ['Sara', 'Suárez Rincón', '1997-09-17', 'Neiva'],
  ['Nicolás', 'Ramírez Correa', '1989-04-21', 'Armenia'],
  ['Laura', 'García Benítez', '1991-11-28', 'Montería'],
  ['Juan Pablo', 'Mejía Lozano', '1988-06-13', 'Sincelejo'],
  ['Mariana', 'Ospina Cano', '2003-01-07', 'Tunja'],
  ['Tomás', 'Zapata Ríos', '1990-08-30', 'Popayán'],
  ['Salomé', 'Giraldo Marín', '1998-03-03', 'Quibdó'],
  ['Emilio', 'Restrepo Ángel', '1986-12-24', 'Riohacha'],
  ['Antonella', 'Quintero Duarte', '2001-05-16', 'Valledupar'],
  ['Samuel', 'Navarro Prada', '1993-09-09', 'Yopal'],
  ['Renata', 'Pineda Céspedes', '1995-02-18', 'Florencia'],
  ['Gabriel', 'Arango Betancur', '1984-07-07', 'Leticia']
];

const personas = nombres.map(([nombres, apellidos, fechaNacimiento, ciudad], index) => {
  const id = index + 1;
  const conTelefonos = index % 3 !== 0;
  const conPerfiles = index % 4 !== 0;

  const edad = (() => {
    const [year, month, day] = fechaNacimiento.split('-').map(Number);
    const now = new Date();
    let value = now.getUTCFullYear() - year;
    const monthDiff = now.getUTCMonth() + 1 - month;
    if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < day)) {
      value -= 1;
    }
    return value;
  })();

  return {
    id,
    nombres,
    apellidos,
    nombreCompleto: `${nombres} ${apellidos}`,
    fechaNacimiento,
    edad,
    ciudad,
    estado: 1,
    telefonos: conTelefonos ? telefonosBase : [],
    perfiles: conPerfiles ? perfilesBase : []
  };
});

const buffer = await generatePersonasPdf({
  personas,
  accountEmail: 'cuenta.prueba@example.com',
  generatedAt: new Date()
});

const docsDir = join(__dirname, '..', 'docs');
await mkdir(docsDir, { recursive: true });

const outputPath = join(docsDir, 'reporte_ejemplo.pdf');
await writeFile(outputPath, buffer);

console.log(`PDF generado: ${outputPath} (${buffer.length} bytes, ${personas.length} personas)`);
