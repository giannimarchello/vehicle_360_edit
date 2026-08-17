import LoaderContent from "./LoaderContent";

interface LoadingPageProps {
  /** Avancement du prechargement, de 0 a 1. */
  progress?: number;
}

const LoadingPage = ({ progress }: LoadingPageProps) => {
  return (
    <div className="flex h-full w-full items-center justify-center bg-neutral-950">
      <LoaderContent progress={progress} />
    </div>
  );
};

export default LoadingPage;
