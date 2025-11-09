import { useState } from "react";

export default function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  async function handleUpload() {
    if (!file) return;

    setStatus("Requesting upload URL...");

    const res = await fetch("https://u2s8ayhd4g.execute-api.us-east-1.amazonaws.com/prod/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size
      })
    });

    const data = await res.json();
    console.log("URL response:", data);

    setStatus("Uploading to S3...");

    await fetch(data.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file
    });

    setStatus("✅ Upload Completed!");
  }

  return (
    <div className="min-h-screen bg-zinc-900 text-white flex items-center justify-center p-6">
      <div className="bg-zinc-800 border border-zinc-700 rounded-xl p-8 w-full max-w-xl shadow-xl">
        <h1 className="text-3xl font-semibold mb-6 text-center">
          Serverless File Uploader
        </h1>

        <div className="flex flex-col items-center gap-4 border-2 border-dashed border-zinc-600 rounded-lg p-8 hover:border-indigo-500 transition">
          <input
            type="file"
            className="hidden"
            id="file-input"
            onChange={(e) => {
              setFile(e.target.files[0]);
              setStatus("");
            }}
          />
          <label
            htmlFor="file-input"
            className="cursor-pointer px-5 py-3 bg-indigo-600 rounded-md hover:bg-indigo-700 transition font-medium"
          >
            Choose File
          </label>

          <p className="text-zinc-400">
            {file ? file.name : "No file selected"}
          </p>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file}
          className="mt-6 w-full px-4 py-3 bg-green-600 disabled:bg-gray-600 rounded-md font-medium hover:bg-green-700 transition"
        >
          Upload
        </button>

        {status && (
          <div className="mt-4 text-center text-zinc-300">
            {status}
          </div>
        )}
      </div>
    </div>
  );
}
