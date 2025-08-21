function VoiceError({ errorMessage }: { errorMessage: string }) {
  return (
    <div className="mx-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-300">
      <p className="text-sm">Recording Error: {errorMessage}</p>
    </div>
  );
}

export default VoiceError;
