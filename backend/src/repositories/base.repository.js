// Repositorio base con operaciones CRUD comunes en Mongoose
class BaseRepository {
    constructor(model) {
        this.model = model;
    }

    async create(data) {
        return await this.model.create(data);
    }

    async getById(id) {
        return await this.model.findById(id);
    }

    async deleteById(id) {
        return await this.model.findByIdAndDelete(id);
    }

    async updateById(id, updateData) {
        return await this.model.findByIdAndUpdate(
            id,
            updateData,
            { returnDocument: "after" }
        );
    }
}

export default BaseRepository;
