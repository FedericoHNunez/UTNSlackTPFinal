import channelRepository from "../repositories/channel.repository.js";
import channelMessageRepository from "../repositories/channelMessage.repository.js";
import ServerError from "../helpers/error.helper.js";

class ChannelService {
    async createChannel(name, description, id_workspace) {
        if (!name || !description || !id_workspace) {
            throw new ServerError("El nombre, la descripción y el espacio de trabajo son obligatorios.", 400);
        }
        return await channelRepository.create({ name, description, id_workspace });
    }

    async getMessagesByChannelId(channel_id) {
        return await channelMessageRepository.getMessagesByChannelId(channel_id);
    }

    async updateChannelById(channel_id, name, description) {
        if (!channel_id) {
            throw new ServerError("El identificador del canal es obligatorio.", 400);
        }
        return await channelRepository.updateById(channel_id, name, description);
    }

    // Elimina todos los mensajes del canal antes de borrar el canal
    async deleteChannelById(channel_id) {
        if (!channel_id) {
            throw new ServerError("El identificador del canal es obligatorio.", 400);
        }
        await channelMessageRepository.deleteAllMessagesByChannelId(channel_id);
        await channelRepository.deleteById(channel_id);
    }
}

const channelService = new ChannelService();
export default channelService;
