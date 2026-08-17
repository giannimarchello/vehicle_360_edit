import Loader from "react-js-loader";

interface LoaderContentProps {
  /** Avancement du prechargement, de 0 a 1. */
  progress?: number;
}

const LoaderContent = ({ progress }: LoaderContentProps) => {
  return (
    <div className="flex flex-col items-center gap-4">
      <Loader
        type="bubble-loop"
        bgColor={"#2dd4bf"}
        title={""}
        color={"#2dd4bf"}
        size={60}
      />
      <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
        Chargement{" "}
        {progress !== undefined ? `${Math.round(progress * 100)}%` : ""}
      </p>
    </div>
  );
};

export default LoaderContent;
