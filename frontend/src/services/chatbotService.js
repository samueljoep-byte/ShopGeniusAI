
import api from "./api";

export const sendChatMessage = async (message) => {
  const response = await api.post(
    "/chatbot",
    { message },
    { timeout: 120000 }
  );

  return response.data.data.reply;
};

