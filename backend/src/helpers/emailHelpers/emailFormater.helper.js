import path from "path";
import { fileURLToPath } from "url";
import ejs from "ejs";
import ENVIRONMENT from "../../config/environment.config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Renderiza una plantilla EJS y construye el objeto de correo para Nodemailer
async function emailFormater(userName = null, email, token = null, subject, emailType, extraData = {}) {
    const templatePath = path.join(__dirname, "../../EmailTemplate", `${emailType}.ejs`);
    const emailContent = await ejs.renderFile(templatePath, {
        userName,
        email,
        token,
        url_base: ENVIRONMENT.URL_FRONTEND,
        ...extraData,
    });

    return {
        to: email,
        from: ENVIRONMENT.EMAIL_USER,
        subject,
        html: emailContent,
    };
}

export default emailFormater;
