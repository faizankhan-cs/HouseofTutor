// [FRIEND-B3] saves a report the server returns as a file
import api, { errorText } from "./friendApi";

export default async function download(path, fileName) {
  try {
    const res = await api.get(path, { responseType: "blob" });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    alert(errorText(error, "Could not create the report."));
  }
}
