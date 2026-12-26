import api from "./api";

export const sendMessageToAgent = async (
    message,
    previousInteractionId = null
) =>
{
    const response = await api.post( "/api/agent/chat", {
        message,
        previousInteractionId,
    } );

    return response.data;
};