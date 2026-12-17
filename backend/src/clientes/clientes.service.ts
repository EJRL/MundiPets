
import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { MYSQL_POOL } from '../database/database.module';

import * as bcrypt from 'bcrypt';

import { randomUUID, randomInt } from 'crypto';

import type {
  Pool,
  ResultSetHeader,
  RowDataPacket,
} from 'mysql2/promise';

interface ImagenCaptcha {
  id: string;
  tipo: string;
}

interface DesafioCaptcha {
  tipo: string;
  seleccionCorrecta: string[];
  expiracion: number;
  verificado: boolean;
}

@Injectable()
export class ClientesService {
  constructor(
    @Inject(MYSQL_POOL)
    private readonly db: Pool,
  ) {}

  // ALMACENAMIENTO TEMPORAL DE LOS DESAFÍOS
  private captchas = new Map<string, DesafioCaptcha>();

  // CATÁLOGO DE IMÁGENES CAPTCHA
  // Los identificadores deben coincidir con los nombres de los PNG.
  private readonly imagenesCaptcha: ImagenCaptcha[] = [
    // PERROS
    { id: 'Primg-1', tipo: 'perro' },
    { id: 'Primg-2', tipo: 'perro' },
    { id: 'Primg-11', tipo: 'perro' },
    { id: 'Primg-15', tipo: 'perro' },

    // GATOS
    { id: 'Gimg-1', tipo: 'gato' },
    { id: 'Gimg-12', tipo: 'gato' },
    { id: 'Gimg-3', tipo: 'gato' },
    { id: 'Gimg-4', tipo: 'gato' },

    // PECES
    { id: 'Pimg-10', tipo: 'pez' },
    { id: 'Pimg-8', tipo: 'pez' },
    { id: 'Pimg-14', tipo: 'pez' },

    // AVES
    { id: 'Aimg-5', tipo: 'ave' },
    { id: 'Aimg-17', tipo: 'ave' },
    { id: 'Aimg-6', tipo: 'ave' },
    { id: 'Aimg-7', tipo: 'ave' },

    // IMÁGENES DE RELLENO
    // Nunca se utilizan como respuestas correctas.
    { id: 'img-20', tipo: 'relleno' },
  ];

  private readonly nombresCaptcha: Record<string, string> = {
    perro: 'perros',
    gato: 'gatos',
    pez: 'peces',
    ave: 'aves',
  };

  // MEZCLAR ELEMENTOS ALEATORIAMENTE
  private mezclar<T>(elementos: T[]): T[] {
    const resultado = [...elementos];

    for (let i = resultado.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);

      [resultado[i], resultado[j]] = [
        resultado[j],
        resultado[i],
      ];
    }

    return resultado;
  }

  // SELECCIONAR UNA CANTIDAD ALEATORIA DE ELEMENTOS
  private seleccionarAleatorios<T>(
    elementos: T[],
    cantidad: number,
  ): T[] {
    return this.mezclar(elementos).slice(0, cantidad);
  }

  // LIMPIAR DESAFÍOS VENCIDOS
  private limpiarCaptchasExpirados() {
    const ahora = Date.now();

    for (const [id, desafio] of this.captchas.entries()) {
      if (desafio.expiracion < ahora) {
        this.captchas.delete(id);
      }
    }

    // EVITAR ACUMULACIÓN EXCESIVA DE DESAFÍOS
    while (this.captchas.size > 500) {
      const primerId = this.captchas.keys().next().value;

      if (!primerId) break;

      this.captchas.delete(primerId);
    }
  }

  // GENERAR DESAFÍO CAPTCHA
  obtenerDesafioCaptcha() {
    this.limpiarCaptchasExpirados();

    // ESPECIES QUE PUEDEN SER OBJETIVO
    const tipos = ['perro', 'gato', 'pez', 'ave'];

    const tipoObjetivo = tipos[randomInt(tipos.length)];

    // OBTENER LAS IMÁGENES DE LA ESPECIE OBJETIVO
    const imagenesDisponibles = this.imagenesCaptcha.filter(
      (imagen) => imagen.tipo === tipoObjetivo,
    );

    // COMPROBAR QUE EXISTAN AL MENOS TRES IMÁGENES
    if (imagenesDisponibles.length < 3) {
      throw new BadRequestException(
        `No hay suficientes imágenes disponibles para la especie: ${tipoObjetivo}.`,
      );
    }

    // SELECCIONAR TRES RESPUESTAS CORRECTAS
    const imagenesObjetivo = this.seleccionarAleatorios(
      imagenesDisponibles,
      3,
    );

    // SELECCIONAR SEIS DISTRACTORES
    // AQUÍ SE INCLUYEN LAS OTRAS ESPECIES Y LAS IMÁGENES DE RELLENO.
    const imagenesDistractorasDisponibles =
      this.imagenesCaptcha.filter(
        (imagen) => imagen.tipo !== tipoObjetivo,
      );

    if (imagenesDistractorasDisponibles.length < 6) {
      throw new BadRequestException(
        'No hay suficientes imágenes para generar el CAPTCHA.',
      );
    }

    const imagenesDistractoras = this.seleccionarAleatorios(
      imagenesDistractorasDisponibles,
      6,
    );

    // MEZCLAR LAS NUEVE IMÁGENES
    const imagenesSeleccionadas = this.mezclar([
      ...imagenesObjetivo,
      ...imagenesDistractoras,
    ]);

    const captchaId = randomUUID();

    // GUARDAR LAS TRES RESPUESTAS CORRECTAS EN EL SERVIDOR
    const seleccionCorrecta = imagenesObjetivo.map(
      (imagen) => imagen.id,
    );

    this.captchas.set(captchaId, {
      tipo: tipoObjetivo,
      seleccionCorrecta,
      expiracion: Date.now() + 2 * 60 * 1000,
      verificado: false,
    });

    // ENVIAR AL FRONTEND SOLAMENTE LOS IDENTIFICADORES
    return {
      captchaId,
      objetivo: this.nombresCaptcha[tipoObjetivo],
      imagenes: imagenesSeleccionadas.map((imagen) => ({
        id: imagen.id,
      })),
    };
  }

  // VALIDAR LA SELECCIÓN DEL CAPTCHA
  validarDesafioCaptcha(
    captchaId: string,
    seleccion: string[],
  ) {
    this.limpiarCaptchasExpirados();

    const desafio = this.captchas.get(captchaId);

    if (!desafio) {
      throw new BadRequestException(
        'El CAPTCHA venció o ya fue utilizado. Intenta nuevamente.',
      );
    }

    if (desafio.verificado) {
      throw new BadRequestException(
        'Este CAPTCHA ya fue verificado.',
      );
    }

    if (!Array.isArray(seleccion)) {
      this.captchas.delete(captchaId);

      throw new BadRequestException(
        'La selección de imágenes no es válida.',
      );
    }

    // ELIMINAR IDENTIFICADORES REPETIDOS
    const seleccionUsuario = [...new Set(seleccion)].sort();

    const seleccionCorrecta = [
      ...desafio.seleccionCorrecta,
    ].sort();

    // EXIGIR EXACTAMENTE TRES IMÁGENES
    if (seleccionUsuario.length !== 3) {
      this.captchas.delete(captchaId);

      throw new BadRequestException(
        'Debes seleccionar exactamente tres imágenes.',
      );
    }

    // COMPARAR LA SELECCIÓN CON LAS RESPUESTAS CORRECTAS
    const respuestaCorrecta =
      seleccionUsuario.every(
        (id, indice) => id === seleccionCorrecta[indice],
      );

    if (!respuestaCorrecta) {
      this.captchas.delete(captchaId);

      throw new BadRequestException(
        'La selección de imágenes es incorrecta. Se generará un nuevo desafío.',
      );
    }

    // MARCAR COMO VERIFICADO
    desafio.verificado = true;

    // DAR CINCO MINUTOS PARA COMPLETAR EL REGISTRO
    desafio.expiracion = Date.now() + 5 * 60 * 1000;

    return {
      valido: true,
      mensaje: 'Verificación completada.',
    };
  }

  // CONSUMIR CAPTCHA VERIFICADO AL REGISTRAR LA CUENTA
  private consumirCaptchaVerificado(captchaId: string) {
    this.limpiarCaptchasExpirados();

    const desafio = this.captchas.get(captchaId);

    if (!desafio || !desafio.verificado) {
      throw new BadRequestException(
        'Debes completar la verificación CAPTCHA antes de registrarte.',
      );
    }

    if (desafio.expiracion < Date.now()) {
      this.captchas.delete(captchaId);

      throw new BadRequestException(
        'La verificación CAPTCHA ha vencido. Intenta nuevamente.',
      );
    }

    // IMPEDIR QUE SE REUTILICE
    this.captchas.delete(captchaId);
  }

  // OBTENER TODOS LOS CLIENTES
  async obtenerTodos() {
    const [clientes] = await this.db.query<RowDataPacket[]>(`
      SELECT
        id,
        documento,
        nombre,
        email AS correo,
        telefono,
        direccion,
        DATE_FORMAT(fecha_registro, '%Y-%m-%d') AS fecha
      FROM clientes
      ORDER BY id DESC
    `);

    return clientes;
  }

  // OBTENER UN CLIENTE POR ID
  async obtenerUno(id: number) {
    const [clientes] = await this.db.execute<RowDataPacket[]>(
      `SELECT
        id,
        documento,
        nombre,
        email AS correo,
        telefono,
        direccion,
        DATE_FORMAT(fecha_registro, '%Y-%m-%d') AS fecha
       FROM clientes
       WHERE id = ?`,
      [id],
    );

    if (clientes.length === 0) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return clientes[0];
  }

  // VALIDAR LOS DATOS
  private validarCliente(datos: any) {
    if (
      !datos ||
      typeof datos.nombre !== 'string' ||
      !datos.nombre.trim()
    ) {
      throw new BadRequestException(
        'El nombre del cliente es obligatorio',
      );
    }

    if (
      datos.correo !== undefined &&
      datos.correo !== null &&
      typeof datos.correo !== 'string'
    ) {
      throw new BadRequestException('Correo inválido');
    }

    if (
      datos.correo &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())
    ) {
      throw new BadRequestException('El correo no es válido');
    }
  }

  // MANEJAR DOCUMENTO Y CORREO REPETIDOS
  private manejarError(error: any) {
    if (error?.code === 'ER_DUP_ENTRY') {
      throw new ConflictException(
        'Ya existe un cliente con ese documento o correo electrónico.',
      );
    }

    throw error;
  }

  // REGISTRAR CLIENTE NORMAL
  async crear(datos: any) {
    this.validarCliente(datos);

    try {
      const [resultado] = await this.db.execute<ResultSetHeader>(
        `INSERT INTO clientes
          (
            documento,
            nombre,
            email,
            telefono,
            direccion
          )
         VALUES (?, ?, ?, ?, ?)`,
        [
          datos.documento?.trim() || null,
          datos.nombre.trim(),
          datos.correo?.trim().toLowerCase() || null,
          datos.telefono?.trim() || null,
          datos.direccion?.trim() || null,
        ],
      );

      return this.obtenerUno(resultado.insertId);
    } catch (error) {
      this.manejarError(error);
    }
  }

  // REGISTRAR CUENTA DE CLIENTE
  async registrarCuenta(datos: any) {
    this.validarCliente(datos);

    if (
      typeof datos.correo !== 'string' ||
      !datos.correo.trim()
    ) {
      throw new BadRequestException(
        'El correo electrónico es obligatorio',
      );
    }

    if (
      typeof datos.password !== 'string' ||
      datos.password.length < 8
    ) {
      throw new BadRequestException(
        'La contraseña debe tener al menos 8 caracteres',
      );
    }

    // EXIGIR UN CAPTCHA PREVIAMENTE VERIFICADO
    this.consumirCaptchaVerificado(datos.captchaId);

    const correo = datos.correo.trim().toLowerCase();

    const conexion = await this.db.getConnection();

    try {
      await conexion.beginTransaction();

      // COMPROBAR SI YA EXISTE UNA CUENTA CON ESE CORREO
      const [usuarios] = await conexion.execute<RowDataPacket[]>(
        `SELECT id
         FROM usuarios
         WHERE email = ?
         FOR UPDATE`,
        [correo],
      );

      if (usuarios.length > 0) {
        throw new ConflictException(
          'Ya existe una cuenta registrada con ese correo.',
        );
      }

      // BUSCAR SI EL CLIENTE YA FUE REGISTRADO ANTERIORMENTE
      const [clientes] = await conexion.execute<RowDataPacket[]>(
        `SELECT id, nombre
         FROM clientes
         WHERE email = ?
         FOR UPDATE`,
        [correo],
      );

      let clienteId: number;
      let nombreCliente: string;

      if (clientes.length > 0) {
        clienteId = clientes[0].id;
        nombreCliente = clientes[0].nombre;
      } else {
        const [resultado] = await conexion.execute<ResultSetHeader>(
          `INSERT INTO clientes
            (documento, nombre, email, telefono, direccion)
           VALUES (?, ?, ?, ?, ?)`,
          [
            datos.documento?.trim() || null,
            datos.nombre.trim(),
            correo,
            datos.telefono?.trim() || null,
            datos.direccion?.trim() || null,
          ],
        );

        clienteId = resultado.insertId;
        nombreCliente = datos.nombre.trim();
      }

      // CIFRAR LA CONTRASEÑA
      const passwordHash = await bcrypt.hash(datos.password, 10);

      // CREAR EL USUARIO VINCULADO AL CLIENTE
      const [resultadoUsuario] =
        await conexion.execute<ResultSetHeader>(
          `INSERT INTO usuarios
            (
              nombre,
              email,
              password_hash,
              rol,
              cliente_id,
              estado
            )
           VALUES (?, ?, ?, 'Cliente', ?, 'Activo')`,
          [
            nombreCliente,
            correo,
            passwordHash,
            clienteId,
          ],
        );

      await conexion.commit();

      return {
        mensaje: 'Cuenta de cliente registrada correctamente',
        usuario: {
          id: resultadoUsuario.insertId,
          nombre: nombreCliente,
          email: correo,
          rol: 'Cliente',
          cliente_id: clienteId,
        },
      };
    } catch (error) {
      await conexion.rollback();

      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      if ((error as any)?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          'El correo o documento ya está registrado.',
        );
      }

      throw error;
    } finally {
      conexion.release();
    }
  }

  // ACTUALIZAR CLIENTE
  async actualizar(id: number, datos: any) {
    await this.obtenerUno(id);

    this.validarCliente(datos);

    try {
      await this.db.execute(
        `UPDATE clientes
         SET
           documento = ?,
           nombre = ?,
           email = ?,
           telefono = ?,
           direccion = ?
         WHERE id = ?`,
        [
          datos.documento?.trim() || null,
          datos.nombre.trim(),
          datos.correo?.trim().toLowerCase() || null,
          datos.telefono?.trim() || null,
          datos.direccion?.trim() || null,
          id,
        ],
      );

      return this.obtenerUno(id);
    } catch (error) {
      this.manejarError(error);
    }
  }

  // ELIMINAR CLIENTE
  async eliminar(id: number) {
    await this.obtenerUno(id);

    try {
      await this.db.execute(
        'DELETE FROM clientes WHERE id = ?',
        [id],
      );
    } catch {
      throw new BadRequestException(
        'No se puede eliminar este cliente porque está relacionado con otros registros.',
      );
    }

    return {
      mensaje: 'Cliente eliminado correctamente',
    };
  }
}
