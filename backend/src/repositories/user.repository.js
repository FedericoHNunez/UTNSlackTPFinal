import BaseRepository from "./base.repository.js";
import userModel from "../models/user.model.js";

class UserRepository extends BaseRepository {
    constructor() {
        super(userModel);
    }

    async getByEmail(email) {
        return await this.model.findOne({ email });
    }

    async getByUserName(userName) {
        return await this.model.findOne({ userName });
    }

    // Baja lógica de la cuenta del usuario
    async softDeleteById(userId) {
        await this.model.findByIdAndUpdate(userId, { active: false });
    }
}

const userRepository = new UserRepository();
export default userRepository;
