export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-[70vh] flex-col items-center justify-center text-center text-gray-500">
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
