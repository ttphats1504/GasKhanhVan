import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ContainerProps = {
  children: ReactNode;
  className?: string;
};

/** Single gutter system — no 5% side gray bars */
const Container = ({ children, className }: ContainerProps) => {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-site px-4 sm:px-5 md:px-6 lg:px-8 xl:px-12",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default Container;
