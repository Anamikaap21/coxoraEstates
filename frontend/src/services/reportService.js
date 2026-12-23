import api from "./api";

export const getReportData = async (params = {}) => {
  const { data } = await api.get("/admin/reports", { params });
  return data.data;
};

export const downloadReportCsv = async (params = {}) => {
  const response = await api.get("/admin/reports", {
    params: { ...params, format: "csv" },
    responseType: "blob",
  });
  return response.data;
};
