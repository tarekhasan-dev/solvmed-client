"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
interface HealthResponse {
  success: boolean;
  message: string;
}
export default function ApiTestPage() {
  const [result, setResult] = useState("Connecting...");
  useEffect(() => {
    apiRequest<HealthResponse>("/api/health")
      .then((data) => setResult(data.message))
      .catch(() => setResult("Backend connection failed."));
  }, []);
  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>SolvMed API Connection Test</h1>
      <p>{result}</p>
    </main>
  );
}
