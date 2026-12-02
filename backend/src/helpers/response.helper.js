// Estructura uniforme para respuestas HTTP exitosas
const successResponse = (res, message, data = null, status = 200) => {
    return res.status(status).json({
        ok: true,
        status,
        message,
        data,
    });
};

export default successResponse;
