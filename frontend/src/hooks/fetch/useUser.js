import useRequest from "./useRequest.js";
import { deleteUserMe } from "../../services/authService.js";

export const useDeleteUser = () => {
    const { loading, error, response, sendRequest } = useRequest();

    const deleteUser = (userToken) => {
        if (userToken) {
            sendRequest(() => deleteUserMe(userToken));
        }
    };

    return {
        delete_user_loading: loading,
        delete_user_error: error,
        delete_user_response: response,
        deleteUser,
    };
};
