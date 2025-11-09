import { useState } from "react";
import { Upload } from "lucide-react";

export default function App() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [msg, setMsg] = useState("");

  const API_BASE = "https://u2s8ayhd4g.execute-api.us-east-1.amazonaws.com/prod";

  async function uploadAll() {
    if (!files.length) return;
    setUploading(true);
    setMsg("");

    let completed = 0;

    for (const file of files) {
      // 1) request presigned URL
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size
        })
      });
      const data = await res.json();
      const uploadUrl = data.uploadUrl;

      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("Content-Type", file.type);

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setProgress(Math.round((e.loaded / e.total) * 100));
          }
        };

        xhr.onload = resolve;
        xhr.onerror = reject;
        xhr.send(file);
      });

      completed++;
    }

    setMsg(`✅ uploaded ${completed} file(s)`);
    setUploading(false);
    setFiles([]);
    setProgress(0);
  }

  return (
    <div className="min-h-screen bg-[#f4f7ff] flex items-center justify-center p-6">
      <div className="bg-white shadow-xl p-10 rounded-3xl max-w-2xl w-full border border-gray-200">
        
        <h1 className="text-2xl font-bold flex items-center gap-2 mb-4">
          <Upload className="text-indigo-500" /> 
          Serverless File Uploader
        </h1>

        <p className="text-gray-600 text-sm mb-6">
          Upload files directly to AWS S3 using presigned URLs. Built with Lambda, API Gateway, and DynamoDB.
        </p>

        <label className="border-2 border-dashed border-indigo-300 rounded-xl p-12 text-center cursor-pointer block hover:bg-indigo-50 transition-colors">
          <Upload className="mx-auto text-indigo-400 mb-3" size={48} />
          <p className="font-medium text-gray-700">Click to select files</p>
          <p className="text-gray-400 text-sm">or drag and drop files here</p>
          
          <input 
            type="file" 
            multiple 
            className="hidden"
            onChange={(e) => setFiles([...e.target.files])}
          />
        </label>

        <button 
          className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl disabled:bg-gray-300"
          disabled={!files.length || uploading}
          onClick={uploadAll}
        >
          {uploading ? `Uploading ${progress}%` : "Upload Files"}
        </button>

        {msg && <p className="mt-4 text-green-600 font-medium">{msg}</p>}
      </div>
    </div>
  );
}
