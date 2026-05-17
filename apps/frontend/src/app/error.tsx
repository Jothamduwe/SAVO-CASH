"use client";

export default function Error({ error }: { error: Error }) {
  return <div className="glass rounded-2xl p-4">Something went wrong: {error.message}</div>;
}
