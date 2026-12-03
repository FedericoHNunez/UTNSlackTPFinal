import express from "express";
import directMessageController from "../controllers/directMessage.controller.js";

const directMessageRouter = express.Router({ mergeParams: true });

directMessageRouter.get('/', directMessageController.getConversationsByUserId);
/**
 * @openapi
 * /workspaces/{workspace_id}/directMessages:
 *   get:
 *     tags: [Direct Messages]
 *     summary: Listar las conversaciones directas del usuario autenticado
 *     description: >
 *       Devuelve la lista de conversaciones privadas del usuario autenticado, una por contacto,
 *       con el último mensaje intercambiado y su fecha (ordenadas de la más reciente a la más antigua).
 *       Solo incluye contactos que pertenecen al workspace indicado y requiere ser miembro del mismo.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *     responses:
 *       200:
 *         description: Conversaciones obtenidas correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessEnvelope'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         directConversations:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Conversation'
 *             example:
 *               ok: true
 *               status: 200
 *               message: Conversaciones obtenidas correctamente.
 *               data:
 *                 directConversations:
 *                   - contact:
 *                       _id: 65f1a2b3c4d5e6f7a8b9c0d6
 *                       userName: maria_gomez
 *                       email: maria@example.com
 *                     lastMessage: ¿Nos juntamos mañana para el TP?
 *                     lastMessageAt: 2026-11-17T11:45:00.000Z
 *       400:
 *         $ref: '#/components/responses/InvalidId400'
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 *       403:
 *         $ref: '#/components/responses/Forbidden403'
 *       404:
 *         description: El workspace o el usuario del token no existen en la base de datos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               workspace_inexistente:
 *                 summary: El workspace no existe
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Espacio de trabajo no encontrado.
 *               usuario_inexistente:
 *                 summary: El usuario del token no existe
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Usuario no encontrado.
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 */
directMessageRouter.post('/:user_id', directMessageController.createDirectMessage);
/**
 * @openapi
 * /workspaces/{workspace_id}/directMessages/{user_id}:
 *   post:
 *     tags: [Direct Messages]
 *     summary: Enviar un mensaje directo
 *     description: >
 *       Crea un mensaje directo del usuario autenticado hacia el usuario indicado en `user_id`.
 *       Requiere ser miembro del workspace y que el destinatario también pertenezca a él.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 *                 description: Contenido del mensaje directo.
 *                 example: ¿Nos juntamos mañana para el TP?
 *     responses:
 *       200:
 *         description: Mensaje directo enviado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessEnvelope'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         newDirectMessage:
 *                           $ref: '#/components/schemas/DirectMessage'
 *             example:
 *               ok: true
 *               status: 200
 *               message: Mensaje directo enviado correctamente.
 *               data:
 *                 newDirectMessage:
 *                   _id: 65f1a2b3c4d5e6f7a8b9c0d9
 *                   content: ¿Nos juntamos mañana para el TP?
 *                   id_sender: 65f1a2b3c4d5e6f7a8b9c0d3
 *                   id_receiver: 65f1a2b3c4d5e6f7a8b9c0d6
 *                   id_workspace: 65f1a2b3c4d5e6f7a8b9c0d1
 *                   active: true
 *                   createdAt: 2026-11-17T12:00:00.000Z
 *                   updatedAt: 2026-11-17T12:00:00.000Z
 *       400:
 *         description: Mensaje faltante, ObjectId inválido o JSON malformado.
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/ErrorEnvelope'
 *                 - $ref: '#/components/schemas/InvalidJson'
 *             examples:
 *               mensaje_faltante:
 *                 summary: Falta el contenido del mensaje
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: null
 *                   message: Los datos para enviar el mensaje directo están incompletos.
 *               id_invalido:
 *                 summary: ObjectId inválido en la URL
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: INVALID_ID
 *                   message: El identificador proporcionado no tiene un formato válido.
 *               json_malformado:
 *                 summary: JSON con sintaxis inválida
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: El formato JSON enviado es inválido. Verifica comillas y sintaxis.
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 *       403:
 *         description: El usuario autenticado no pertenece al workspace o el destinatario tampoco es miembro.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               no_miembro:
 *                 summary: El usuario autenticado no pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: No tienes permisos para acceder a este espacio de trabajo.
 *               destinatario_no_miembro:
 *                 summary: El destinatario no pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: El usuario destinatario no pertenece a este espacio de trabajo.
 *       404:
 *         description: El workspace, el destinatario o el usuario emisor no existen.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               workspace_inexistente:
 *                 summary: El workspace no existe
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Espacio de trabajo no encontrado.
 *               destinatario_inexistente:
 *                 summary: No existe el usuario destinatario
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: No se encontró al usuario destinatario.
 *               usuario_inexistente:
 *                 summary: El usuario del token no existe
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Usuario no encontrado.
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 */
directMessageRouter.patch('/:user_id', directMessageController.editMessageContent);
/**
 * @openapi
 * /workspaces/{workspace_id}/directMessages/{user_id}:
 *   patch:
 *     tags: [Direct Messages]
 *     summary: Editar el contenido de un mensaje directo
 *     description: >
 *       Actualiza el contenido de un mensaje directo identificado por `message_id` (enviado en el body).
 *       Solo el autor (`id_sender`) puede editar el mensaje, este no debe haber sido eliminado
 *       y debe pertenecer al workspace indicado en la ruta.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message_id, content]
 *             properties:
 *               message_id:
 *                 type: string
 *                 description: ID del mensaje directo a editar (ObjectId de MongoDB).
 *                 example: 65f1a2b3c4d5e6f7a8b9c0d9
 *               content:
 *                 type: string
 *                 description: Nuevo contenido del mensaje.
 *                 example: Mejor nos juntamos el jueves.
 *     responses:
 *       200:
 *         description: Mensaje editado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessEnvelope'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         editedMessage:
 *                           $ref: '#/components/schemas/DirectMessage'
 *             example:
 *               ok: true
 *               status: 200
 *               message: Mensaje editado correctamente.
 *               data:
 *                 editedMessage:
 *                   _id: 65f1a2b3c4d5e6f7a8b9c0d9
 *                   content: Mejor nos juntamos el jueves.
 *                   id_sender: 65f1a2b3c4d5e6f7a8b9c0d3
 *                   id_receiver: 65f1a2b3c4d5e6f7a8b9c0d6
 *                   id_workspace: 65f1a2b3c4d5e6f7a8b9c0d1
 *                   active: true
 *                   createdAt: 2026-11-17T12:00:00.000Z
 *                   updatedAt: 2026-11-17T12:05:00.000Z
 *       400:
 *         description: message_id o content faltantes, mensaje ya eliminado, ObjectId inválido o JSON malformado.
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/ErrorEnvelope'
 *                 - $ref: '#/components/schemas/InvalidJson'
 *             examples:
 *               campos_faltantes:
 *                 summary: Falta el identificador o el contenido
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: null
 *                   message: El identificador del mensaje y el nuevo contenido son obligatorios.
 *               mensaje_eliminado:
 *                 summary: Se intenta editar un mensaje eliminado
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: null
 *                   message: No se puede editar un mensaje eliminado.
 *               id_invalido:
 *                 summary: ObjectId inválido en la URL o en message_id
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: INVALID_ID
 *                   message: El identificador proporcionado no tiene un formato válido.
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 *       403:
 *         description: El usuario no pertenece al workspace o no es el autor del mensaje.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               no_autor:
 *                 summary: No es el autor del mensaje
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: No tienes permisos para editar este mensaje.
 *               no_miembro:
 *                 summary: No pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: No tienes permisos para acceder a este espacio de trabajo.
 *       404:
 *         description: El workspace no existe, el mensaje directo no existe o no pertenece al workspace.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               workspace_inexistente:
 *                 summary: El workspace no existe
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Espacio de trabajo no encontrado.
 *               mensaje_no_encontrado:
 *                 summary: El mensaje no existe o no pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Mensaje no encontrado.
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 */
directMessageRouter.get('/:user_id', directMessageController.getMessagesByReceiverId);
/**
 * @openapi
 * /workspaces/{workspace_id}/directMessages/{user_id}:
 *   get:
 *     tags: [Direct Messages]
 *     summary: Obtener el historial de mensajes con un contacto
 *     description: >
 *       Devuelve los mensajes directos intercambiados entre el usuario autenticado y el contacto
 *       indicado, ordenados del más antiguo al más reciente. Ambos usuarios deben pertenecer
 *       al workspace. Emisor y receptor vienen poblados como `{_id, userName}`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *     responses:
 *       200:
 *         description: Mensajes obtenidos correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessEnvelope'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         messages:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/DirectMessage'
 *             example:
 *               ok: true
 *               status: 200
 *               message: Mensajes obtenidos correctamente.
 *               data:
 *                 messages:
 *                   - _id: 65f1a2b3c4d5e6f7a8b9c0d9
 *                     content: ¿Nos juntamos mañana para el TP?
 *                     id_sender:
 *                       _id: 65f1a2b3c4d5e6f7a8b9c0d3
 *                       userName: juan_perez
 *                     id_receiver:
 *                       _id: 65f1a2b3c4d5e6f7a8b9c0d6
 *                       userName: maria_gomez
 *                     id_workspace: 65f1a2b3c4d5e6f7a8b9c0d1
 *                     active: true
 *                     createdAt: 2026-11-17T12:00:00.000Z
 *                     updatedAt: 2026-11-17T12:00:00.000Z
 *       400:
 *         description: Falta alguno de los identificadores de usuario o ObjectId inválido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               ids_faltantes:
 *                 summary: Falta un identificador de usuario
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: null
 *                   message: Los identificadores de los usuarios son obligatorios.
 *               id_invalido:
 *                 summary: ObjectId inválido en la URL
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: INVALID_ID
 *                   message: El identificador proporcionado no tiene un formato válido.
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 *       403:
 *         description: El usuario autenticado o el contacto no pertenecen al workspace.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               no_miembro:
 *                 summary: El usuario autenticado no pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: No tienes permisos para acceder a este espacio de trabajo.
 *               contacto_no_miembro:
 *                 summary: El contacto no pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: El usuario no pertenece a este espacio de trabajo.
 *       404:
 *         description: El workspace no existe.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             example:
 *               ok: false
 *               status: 404
 *               code: null
 *               message: Espacio de trabajo no encontrado.
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 */
directMessageRouter.delete('/:user_id/:message_id', directMessageController.deleteDirectMessage);
/**
 * @openapi
 * /workspaces/{workspace_id}/directMessages/{user_id}/{message_id}:
 *   delete:
 *     tags: [Direct Messages]
 *     summary: Eliminar un mensaje directo
 *     description: >
 *       Realiza la baja lógica (`active: false`, reemplazando el texto por `"Este mensaje fue eliminado."`)
 *       de un mensaje directo. Solo el autor (`id_sender`) puede eliminarlo y el mensaje
 *       debe pertenecer al workspace indicado en la ruta.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *       - $ref: '#/components/parameters/DirectMessageId'
 *     responses:
 *       200:
 *         description: Mensaje directo eliminado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessEnvelope'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         deletedMessage:
 *                           $ref: '#/components/schemas/DirectMessage'
 *             example:
 *               ok: true
 *               status: 200
 *               message: Mensaje eliminado correctamente.
 *               data:
 *                 deletedMessage:
 *                   _id: 65f1a2b3c4d5e6f7a8b9c0d9
 *                   content: Este mensaje fue eliminado.
 *                   id_sender: 65f1a2b3c4d5e6f7a8b9c0d3
 *                   id_receiver: 65f1a2b3c4d5e6f7a8b9c0d6
 *                   id_workspace: 65f1a2b3c4d5e6f7a8b9c0d1
 *                   active: false
 *                   createdAt: 2026-11-17T12:00:00.000Z
 *                   updatedAt: 2026-11-17T12:10:00.000Z
 *       400:
 *         description: Identificador inválido o el mensaje ya había sido eliminado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               ya_eliminado:
 *                 summary: El mensaje ya estaba eliminado
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: null
 *                   message: El mensaje ya fue eliminado.
 *               id_invalido:
 *                 summary: ObjectId inválido en la URL
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   code: INVALID_ID
 *                   message: El identificador proporcionado no tiene un formato válido.
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 *       403:
 *         description: El usuario no pertenece al workspace o no es el autor del mensaje.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               no_autor:
 *                 summary: No es el autor del mensaje
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: No tienes permisos para eliminar este mensaje.
 *               no_miembro:
 *                 summary: No pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   code: null
 *                   message: No tienes permisos para acceder a este espacio de trabajo.
 *       404:
 *         description: El workspace no existe, el mensaje directo no existe o no pertenece al workspace.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *             examples:
 *               workspace_inexistente:
 *                 summary: El workspace no existe
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Espacio de trabajo no encontrado.
 *               mensaje_no_encontrado:
 *                 summary: El mensaje no existe o no pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   code: null
 *                   message: Mensaje no encontrado.
 *       500:
 *         $ref: '#/components/responses/ServerError500'
 */
export default directMessageRouter;
