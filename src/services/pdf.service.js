import PDFDocument from 'pdfkit';

/**
 * Genera el PDF del reporte de personas con pdfkit (paquete de npm).
 * - Tildes y eñes correctas (fuentes estándar con codificación WinAnsi).
 * - Paginación con "Página X de Y" usando bufferPages.
 * - Texto sin superposición: se reserva espacio y se controla el salto.
 */

const PAGE_MARGIN = 50;
const FOOTER_RESERVED = 40;

function formatDateTime(date) {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      dateStyle: 'long',
      timeStyle: 'short',
      timeZone: 'America/Bogota'
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function formatDateOnly(iso) {
  if (!iso) {
    return 'No registrada';
  }

  const [year, month, day] = String(iso).slice(0, 10).split('-');

  if (!year || !month || !day) {
    return String(iso);
  }

  return `${day}/${month}/${year}`;
}

function contentBottom(doc) {
  return doc.page.height - doc.page.margins.bottom - FOOTER_RESERVED;
}

function ensureSpace(doc, needed) {
  if (doc.y + needed > contentBottom(doc)) {
    doc.addPage();
  }
}

function renderPersona(doc, persona, index) {
  ensureSpace(doc, 120);

  const nombreCompleto =
    persona.nombreCompleto ||
    `${persona.nombres || ''} ${persona.apellidos || ''}`.trim() ||
    'Sin nombre';

  doc
    .font('Helvetica-Bold')
    .fontSize(12)
    .fillColor('#111827')
    .text(`${index}. ${nombreCompleto}`, PAGE_MARGIN, doc.y, {
      width: doc.page.width - PAGE_MARGIN * 2
    });

  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#374151')
    .text(
      `Fecha de nacimiento: ${formatDateOnly(persona.fechaNacimiento)}    Edad: ${persona.edad ?? 'N/D'} años    Ciudad: ${persona.ciudad || 'N/D'}`,
      PAGE_MARGIN,
      doc.y,
      { width: doc.page.width - PAGE_MARGIN * 2 }
    );

  doc.moveDown(0.4);

  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#111827')
    .text('Teléfonos', PAGE_MARGIN, doc.y);

  const telefonos = Array.isArray(persona.telefonos) ? persona.telefonos : [];

  if (telefonos.length === 0) {
    doc
      .font('Helvetica-Oblique')
      .fillColor('#6b7280')
      .text('   Sin registros', PAGE_MARGIN, doc.y);
  } else {
    for (const telefono of telefonos) {
      ensureSpace(doc, 16);
      doc
        .font('Helvetica')
        .fillColor('#374151')
        .text(
          `   • ${telefono.numero} — ${telefono.tipo} — ${telefono.activo ? 'Activo' : 'Inactivo'}`,
          PAGE_MARGIN,
          doc.y,
          { width: doc.page.width - PAGE_MARGIN * 2 }
        );
    }
  }

  doc
    .font('Helvetica-Bold')
    .fillColor('#111827')
    .text('Perfiles sociales', PAGE_MARGIN, doc.y);

  const perfiles = Array.isArray(persona.perfiles) ? persona.perfiles : [];

  if (perfiles.length === 0) {
    doc
      .font('Helvetica-Oblique')
      .fillColor('#6b7280')
      .text('   Sin registros', PAGE_MARGIN, doc.y);
  } else {
    for (const perfil of perfiles) {
      ensureSpace(doc, 16);
      doc
        .font('Helvetica')
        .fillColor('#374151')
        .text(
          `   • ${perfil.redSocial || 'Red social'} — ${perfil.urlPerfil}`,
          PAGE_MARGIN,
          doc.y,
          { width: doc.page.width - PAGE_MARGIN * 2 }
        );
    }
  }

  doc.moveDown(0.5);
  ensureSpace(doc, 16);

  doc
    .moveTo(PAGE_MARGIN, doc.y)
    .lineTo(doc.page.width - PAGE_MARGIN, doc.y)
    .strokeColor('#e5e7eb')
    .lineWidth(1)
    .stroke();

  doc.moveDown(0.6);
}

function addFooters(doc) {
  const range = doc.bufferedPageRange();

  for (let index = range.start; index < range.start + range.count; index += 1) {
    doc.switchToPage(index);

    const originalBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;

    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#6b7280')
      .text(
        `Página ${index - range.start + 1} de ${range.count}`,
        PAGE_MARGIN,
        doc.page.height - 30,
        {
          width: doc.page.width - PAGE_MARGIN * 2,
          align: 'center',
          lineBreak: false
        }
      );

    doc.page.margins.bottom = originalBottom;
  }
}

export function generatePersonasPdf({
  personas,
  accountEmail,
  generatedAt = new Date()
}) {
  return new Promise((resolve, reject) => {
    try {
      const lista = Array.isArray(personas) ? personas : [];

      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: PAGE_MARGIN,
          bottom: PAGE_MARGIN + FOOTER_RESERVED,
          left: PAGE_MARGIN,
          right: PAGE_MARGIN
        },
        bufferPages: true,
        info: {
          Title: 'Reporte de personal',
          Author: 'srv-reportes'
        }
      });

      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .fillColor('#111827')
        .text('Reporte de personal', PAGE_MARGIN, doc.y, {
          width: doc.page.width - PAGE_MARGIN * 2,
          align: 'center'
        });

      doc.moveDown(0.6);

      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#374151')
        .text(
          `Fecha y hora de generación: ${formatDateTime(generatedAt)}`,
          PAGE_MARGIN,
          doc.y,
          { width: doc.page.width - PAGE_MARGIN * 2 }
        )
        .text(
          `Solicitado por: ${accountEmail || 'No identificado'}`,
          PAGE_MARGIN,
          doc.y,
          { width: doc.page.width - PAGE_MARGIN * 2 }
        )
        .text(
          `Total de personas activas: ${lista.length}`,
          PAGE_MARGIN,
          doc.y,
          { width: doc.page.width - PAGE_MARGIN * 2 }
        );

      doc.moveDown(0.8);

      if (lista.length === 0) {
        doc
          .font('Helvetica-Bold')
          .fontSize(12)
          .fillColor('#b91c1c')
          .text(
            'No hay personas activas registradas para incluir en el reporte.',
            PAGE_MARGIN,
            doc.y,
            { width: doc.page.width - PAGE_MARGIN * 2, align: 'center' }
          );
      } else {
        lista.forEach((persona, index) => {
          renderPersona(doc, persona, index + 1);
        });
      }

      addFooters(doc);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
