import api from "./api";

const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/upload/images", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data.data;
};

export const uploadService = {
  uploadImage,
  uploadSvg: uploadImage,
};
