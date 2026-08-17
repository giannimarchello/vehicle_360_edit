import LoaderContent from "./LoaderContent";

interface LoaderDotProps {
  loadingTransition: boolean;
}

const LoaderDot = ({ loadingTransition }: LoaderDotProps) => {
  return (
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ease-out"
      style={{ opacity: loadingTransition ? 0 : 1 }}
    >
      <LoaderContent />
    </div>
  );
};

export default LoaderDot;
