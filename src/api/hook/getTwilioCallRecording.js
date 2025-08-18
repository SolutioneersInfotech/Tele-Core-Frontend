"use client";
import { useQuery } from "@tanstack/react-query";

const fetchRecordings = async () => {
  const res = await fetch("https://tele-core-production.up.railway.app/api/twilio-call-recordings");
  if (!res.ok) {
    throw new Error("Failed to fetch recordings");
  }
  return res.json();
};

export function useRecordings() {
  return useQuery({
    queryKey: ["recordings"],
    queryFn: fetchRecordings,
    staleTime: 1000 * 60, // 1 minute cache
  });
}
