import { AppError } from '../utils/errors.js';
import { parseDateOnly, isFutureDate } from '../utils/date.js';
import { TIPOS_TELEFONO } from '../domain/telefono.js';

const URL_REGEX = /^https?:\/\/.+/i;

function createCollector() {
  const errores = [];

  return {
    add(campo, mensaje) {
      errores.push({ campo, mensaje });
    },
    throwIfAny() {
      if (errores.length > 0) {
        throw new AppError('Datos inválidos', 400, errores);
      }
    }
  };
}

export function validateId(value, campo = 'id') {
  const number = Number(value);

  if (!Number.isInteger(number) || number <= 0) {
    throw new AppError('Datos inválidos', 400, [
      { campo, mensaje: 'Debe ser un identificador entero positivo' }
    ]);
  }

  return number;
}

function readText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function validatePersonaInput(input = {}, { partial = false } = {}) {
  const collector = createCollector();
  const output = {};

  if (!partial || input.nombres !== undefined) {
    const nombres = readText(input.nombres);

    if (!nombres) {
      collector.add('nombres', 'Los nombres son obligatorios');
    } else if (nombres.length > 100) {
      collector.add('nombres', 'Los nombres no deben superar 100 caracteres');
    }

    output.nombres = nombres;
  }

  if (!partial || input.apellidos !== undefined) {
    const apellidos = readText(input.apellidos);

    if (!apellidos) {
      collector.add('apellidos', 'Los apellidos son obligatorios');
    } else if (apellidos.length > 100) {
      collector.add(
        'apellidos',
        'Los apellidos no deben superar 100 caracteres'
      );
    }

    output.apellidos = apellidos;
  }

  if (!partial || input.ciudad !== undefined) {
    const ciudad = readText(input.ciudad);

    if (!ciudad) {
      collector.add('ciudad', 'La ciudad es obligatoria');
    } else if (ciudad.length > 100) {
      collector.add('ciudad', 'La ciudad no debe superar 100 caracteres');
    }

    output.ciudad = ciudad;
  }

  const rawFecha = input.fecha_nacimiento ?? input.fechaNacimiento;

  if (!partial || rawFecha !== undefined) {
    const parsed = parseDateOnly(rawFecha);

    if (!parsed) {
      collector.add(
        'fecha_nacimiento',
        'La fecha de nacimiento debe ser una fecha real en formato AAAA-MM-DD'
      );
    } else if (isFutureDate(parsed.date)) {
      collector.add(
        'fecha_nacimiento',
        'La fecha de nacimiento no puede ser futura'
      );
    } else {
      output.fechaNacimiento = parsed.iso;
    }
  }

  collector.throwIfAny();

  return output;
}

export function validateTelefonoInput(input = {}, { partial = false } = {}) {
  const collector = createCollector();
  const output = {};

  if (!partial) {
    const usuarioId = Number(input.usuario_id ?? input.usuarioId);

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
      collector.add(
        'usuario_id',
        'La persona es obligatoria y debe ser un identificador válido'
      );
    } else {
      output.usuarioId = usuarioId;
    }
  }

  if (!partial || input.numero !== undefined) {
    const numero = readText(input.numero);

    if (!/^\+?\d{7,15}$/.test(numero)) {
      collector.add(
        'numero',
        'El teléfono debe tener entre 7 y 15 dígitos (admite + inicial)'
      );
    }

    output.numero = numero;
  }

  if (!partial || input.tipo !== undefined) {
    if (!TIPOS_TELEFONO.includes(input.tipo)) {
      collector.add(
        'tipo',
        `El tipo debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`
      );
    } else {
      output.tipo = input.tipo;
    }
  }

  if (input.activo !== undefined) {
    if (typeof input.activo !== 'boolean') {
      collector.add('activo', 'El campo activo debe ser verdadero o falso');
    } else {
      output.activo = input.activo;
    }
  } else if (!partial) {
    output.activo = true;
  }

  collector.throwIfAny();

  return output;
}

export function validateRedSocialInput(input = {}, { partial = false } = {}) {
  const collector = createCollector();
  const output = {};

  if (!partial || input.nombre !== undefined) {
    const nombre = readText(input.nombre);

    if (!nombre) {
      collector.add('nombre', 'El nombre de la red social es obligatorio');
    } else if (nombre.length > 60) {
      collector.add(
        'nombre',
        'El nombre de la red social no debe superar 60 caracteres'
      );
    }

    output.nombre = nombre;
  }

  collector.throwIfAny();

  return output;
}

export function validatePerfilSocialInput(input = {}, { partial = false } = {}) {
  const collector = createCollector();
  const output = {};

  if (!partial) {
    const redSocialId = Number(input.red_social_id ?? input.redSocialId);
    const usuarioId = Number(input.usuario_id ?? input.usuarioId);

    if (!Number.isInteger(redSocialId) || redSocialId <= 0) {
      collector.add(
        'red_social_id',
        'La red social es obligatoria y debe ser un identificador válido'
      );
    } else {
      output.redSocialId = redSocialId;
    }

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
      collector.add(
        'usuario_id',
        'La persona es obligatoria y debe ser un identificador válido'
      );
    } else {
      output.usuarioId = usuarioId;
    }
  }

  if (!partial || input.url_perfil !== undefined || input.urlPerfil !== undefined) {
    const url = readText(input.url_perfil ?? input.urlPerfil);

    if (!url) {
      collector.add('url_perfil', 'La URL del perfil es obligatoria');
    } else if (url.length > 500) {
      collector.add(
        'url_perfil',
        'La URL del perfil no debe superar 500 caracteres'
      );
    } else if (!URL_REGEX.test(url)) {
      collector.add(
        'url_perfil',
        'La URL del perfil debe empezar por http:// o https://'
      );
    }

    output.urlPerfil = url;
  }

  collector.throwIfAny();

  return output;
}
